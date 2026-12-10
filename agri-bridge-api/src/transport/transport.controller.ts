
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { Request } from 'express';

import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { CreateDeliveryRequestDto } from './dto/create-delivery-request.dto';
import { CreateTransportProviderDto } from './dto/create-transport-provider.dto';
import { UpdateDeliveryRequestStatusDto } from './dto/update-delivery-request-status.dto';
import { UpdateTransportAvailabilityDto } from './dto/update-transport-availability.dto';
import { UpdateTransportProviderDto } from './dto/update-transport-provider.dto';

import { TransportService } from './transport.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    roles: UserRole[];
  };
}

@Controller('transport/providers')
export class TransportController {
  constructor(
    private readonly transportService: TransportService,
  ) {}

  // Transport provider profile

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateTransportProviderDto,
  ) {
    return this.transportService.create(req.user.id, dto);
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Get('my')
  findMyProfile(@Req() req: AuthenticatedRequest) {
    return this.transportService.findMyProfile(req.user.id);
  }

  @Public()
  @Get('available')
  findAvailableProviders() {
    return this.transportService.findAvailableProviders();
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Patch('my')
  update(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateTransportProviderDto,
  ) {
    return this.transportService.update(req.user.id, dto);
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Patch('my/availability')
  updateAvailability(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateTransportAvailabilityDto,
  ) {
    return this.transportService.updateAvailability(
      req.user.id,
      dto.isAvailable,
    );
  }

  // Delivery requests

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Post('requests')
  createDeliveryRequest(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateDeliveryRequestDto,
  ) {
    return this.transportService.createDeliveryRequest(
      req.user.id,
      dto,
    );
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Get('requests/my')
  findMyDeliveryRequests(@Req() req: AuthenticatedRequest) {
    return this.transportService.findMyDeliveryRequests(
      req.user.id,
    );
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Get('requests/available')
  findAvailableDeliveryRequests() {
    return this.transportService.findAvailableDeliveryRequests();
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Get('requests/assigned')
  findAssignedDeliveryRequests(
    @Req() req: AuthenticatedRequest,
  ) {
    return this.transportService.findAssignedDeliveryRequests(
      req.user.id,
    );
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Patch('requests/:id/status')
  updateDeliveryRequestStatus(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateDeliveryRequestStatusDto,
  ) {
    return this.transportService.updateDeliveryRequestStatus(
      req.user.id,
      id,
      dto,
    );
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Patch('requests/:id/cancel')
  cancelDeliveryRequest(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.transportService.cancelDeliveryRequest(
      req.user.id,
      id,
    );
  }
}
