import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
  };
}

@ApiTags('Notifications')
@ApiBearerAuth('JWT-auth')
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Post()
  @Roles(UserRole.REGIONAL_ADMIN, UserRole.NATIONAL_ADMIN)
  @ApiOperation({
    summary: 'Create a notification',
    description: 'Allows regional and national administrators to send a notification to a specific user.',
  })
  @ApiResponse({
    status: 201,
    description: 'Notification successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid notification data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only regional and national administrators can create notifications.',
  })
  create(@Body() dto: CreateNotificationDto) {
    return this.notificationsService.create(dto);
  }

  @Get('my')
  @ApiOperation({
    summary: 'Get my notifications',
    description: 'Returns notifications belonging to the authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'User notifications retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  findMyNotifications(@Req() req: AuthenticatedRequest) {
    return this.notificationsService.findMyNotifications(req.user.id);
  }

  @Get('unread-count')
  @ApiOperation({
    summary: 'Get unread notification count',
    description: 'Returns the number of unread notifications belonging to the authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'Unread notification count retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  countUnread(@Req() req: AuthenticatedRequest) {
    return this.notificationsService.countUnread(req.user.id);
  }

  @Patch('read-all')
  @ApiOperation({
    summary: 'Mark all notifications as read',
    description: 'Marks all notifications belonging to the authenticated user as read.',
  })
  @ApiResponse({
    status: 200,
    description: 'Notifications marked as read successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  markAllAsRead(@Req() req: AuthenticatedRequest) {
    return this.notificationsService.markAllAsRead(req.user.id);
  }

  @Patch(':id/read')
  @ApiOperation({
    summary: 'Mark a notification as read',
    description: 'Marks a specific notification belonging to the authenticated user as read.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique notification ID.',
    example: 'notification-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Notification marked as read successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 404,
    description: 'Notification not found.',
  })
  markAsRead(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.notificationsService.markAsRead(req.user.id, id);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a notification',
    description: 'Deletes a specific notification belonging to the authenticated user.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique notification ID.',
    example: 'notification-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Notification deleted successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 404,
    description: 'Notification not found.',
  })
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.notificationsService.remove(req.user.id, id);
  }
}