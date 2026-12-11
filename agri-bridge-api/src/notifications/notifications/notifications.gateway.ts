
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import type { Server, Socket } from 'socket.io';

import { Notification } from '../entities/notification.entity';
import { UsersService } from '../../users/users.service';

interface JwtPayload {
  sub: string;
  roles: string[];
}

@WebSocketGateway({
  namespace: '/notifications',
  cors: {
    origin: 'http://localhost:3000',
    credentials: true,
  },
})

export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const authToken = client.handshake.auth?.token;

      const authorization =
        client.handshake.headers.authorization;

      const bearerToken =
        typeof authorization === 'string' &&
        authorization.startsWith('Bearer ')
          ? authorization.substring(7)
          : undefined;

      const token =
        typeof authToken === 'string'
          ? authToken
          : bearerToken;

      if (!token) {
        client.disconnect(true);
        return;
      }

      const payload =
        await this.jwtService.verifyAsync<JwtPayload>(token, {
          algorithms: ['HS256'],
        });

      if (
        !payload.sub ||
        !Array.isArray(payload.roles)
      ) {
        client.disconnect(true);
        return;
      }

      const user = await this.usersService.findById(payload.sub);

      if (!user || !user.isActive) {
        client.disconnect(true);
        return;
      }

      client.data.userId = user.id;
      client.data.roles = user.roles;

      await client.join(`user:${user.id}`);
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    delete client.data.userId;
    delete client.data.roles;
  }

  sendToUser(
    userId: string,
    notification: Pick<
      Notification,
      'id' | 'type' | 'title' | 'message' | 'createdAt'
    >,
  ) {
    this.server
      .to(`user:${userId}`)
      .emit('notification', {
        id: notification.id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        createdAt: notification.createdAt,
      });
  }
}
