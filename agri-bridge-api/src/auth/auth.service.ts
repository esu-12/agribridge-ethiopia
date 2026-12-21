
import { randomUUID } from 'crypto';

import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { JwtSignOptions } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import { UserRole } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();

    const existingUser =
      await this.usersService.findByEmail(email);

    if (existingUser) {
      throw new ConflictException(
        'An account with this email already exists',
      );
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
    });

    const user = await this.usersService.create({
      fullName: dto.fullName.trim(),
      email,
      passwordHash,
      roles: [dto.role ?? UserRole.FARMER],
    });

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      roles: user.roles,
      createdAt: user.createdAt,
    };
  }

  async login(dto: LoginDto) {
    const user =
      await this.usersService.findByEmailForAuth(dto.email);

    if (
      !user ||
      !user.passwordHash ||
      !(await argon2.verify(user.passwordHash, dto.password)) ||
      !user.isActive
    ) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const payload = {
      sub: user.id,
      roles: user.roles,
    };

    const accessToken =
      await this.jwtService.signAsync(payload);

    const refreshToken = await this.jwtService.signAsync(
      {
        ...payload,
        jti: randomUUID(),
      },
      {
        secret: this.configService.getOrThrow<string>(
          'JWT_REFRESH_SECRET',
        ),
        expiresIn: (this.configService.get<string>(
          'JWT_REFRESH_EXPIRES_IN',
        ) ?? '7d') as JwtSignOptions['expiresIn'],
      },
    );

    const refreshTokenHash = await argon2.hash(
      refreshToken,
      {
        type: argon2.argon2id,
      },
    );

    await this.usersService.updateRefreshTokenHash(
      user.id,
      refreshTokenHash,
    );

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn:
        this.configService.get<string>(
          'JWT_ACCESS_EXPIRES_IN',
        ) ?? '15m',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        roles: user.roles,
      },
    };
  }

  async refresh(refreshToken: string) {
    let payload: { sub: string; roles: string[] };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.getOrThrow<string>(
          'JWT_REFRESH_SECRET',
        ),
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (!payload.sub || !Array.isArray(payload.roles)) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.usersService.findByIdForRefresh(
      payload.sub,
    );

    if (
      !user ||
      !user.isActive ||
      !user.refreshTokenHash ||
      !(await argon2.verify(user.refreshTokenHash, refreshToken))
    ) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenPayload = {
      sub: user.id,
      roles: user.roles,
    };

    const accessToken =
      await this.jwtService.signAsync(tokenPayload);

    const newRefreshToken = await this.jwtService.signAsync(
      {
        ...tokenPayload,
        jti: randomUUID(),
      },
      {
        secret: this.configService.getOrThrow<string>(
          'JWT_REFRESH_SECRET',
        ),
        expiresIn: (
          this.configService.get<string>(
            'JWT_REFRESH_EXPIRES_IN',
          ) ?? '7d'
        ) as JwtSignOptions['expiresIn'],
      },
    );

    const newRefreshTokenHash = await argon2.hash(
      newRefreshToken,
      {
        type: argon2.argon2id,
      },
    );

    await this.usersService.updateRefreshTokenHash(
      user.id,
      newRefreshTokenHash,
    );

    return {
      accessToken,
      refreshToken: newRefreshToken,
      tokenType: 'Bearer',
      expiresIn:
        this.configService.get<string>(
          'JWT_ACCESS_EXPIRES_IN',
        ) ?? '15m',
    };
  }

  async logout(
    refreshToken: string,
  ): Promise<{ message: string }> {
    let payload: { sub: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.getOrThrow<string>(
          'JWT_REFRESH_SECRET',
        ),
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (!payload.sub) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.usersService.findByIdForRefresh(
      payload.sub,
    );

    if (
      !user ||
      !user.isActive ||
      !user.refreshTokenHash ||
      !(await argon2.verify(user.refreshTokenHash, refreshToken))
    ) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.usersService.updateRefreshTokenHash(
      user.id,
      null,
    );

    return {
      message: 'Logged out successfully',
    };
  }

  async getProfile(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user || !user.isActive) {
      throw new UnauthorizedException(
        'User not found or inactive',
      );
    }

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      roles: user.roles,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }
}
