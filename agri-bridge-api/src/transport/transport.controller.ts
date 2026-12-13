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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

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

@ApiTags('Transport')
@Controller('transport/providers')
export class TransportController {
  constructor(
    private readonly transportService: TransportService,
  ) {}

  // Transport provider profile

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Post()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Create a transport provider profile',
    description:
      'Allows a transport provider to register vehicle information and service regions.',
  })
  @ApiResponse({
    status: 201,
    description: 'Transport provider profile created successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid transport provider information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only transport providers can create a profile.',
  })
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateTransportProviderDto,
  ) {
    return this.transportService.create(req.user.id, dto);
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Get('my')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get my transport provider profile',
  })
  @ApiResponse({
    status: 200,
    description: 'Transport provider profile retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 404,
    description: 'Transport provider profile not found.',
  })
  findMyProfile(@Req() req: AuthenticatedRequest) {
    return this.transportService.findMyProfile(req.user.id);
  }

  @Public()
  @Get('available')
  @ApiOperation({
    summary: 'Get available transport providers',
    description:
      'Public endpoint that returns transport providers currently available for delivery services.',
  })
  @ApiResponse({
    status: 200,
    description: 'Available transport providers retrieved successfully.',
  })
  findAvailableProviders() {
    return this.transportService.findAvailableProviders();
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Patch('my')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Update my transport provider profile',
  })
  @ApiResponse({
    status: 200,
    description: 'Transport provider profile updated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid update information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 404,
    description: 'Transport provider profile not found.',
  })
  update(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateTransportProviderDto,
  ) {
    return this.transportService.update(req.user.id, dto);
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Patch('my/availability')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Update transport provider availability',
    description:
      'Allows a transport provider to change their availability status.',
  })
  @ApiResponse({
    status: 200,
    description: 'Transport provider availability updated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid availability value.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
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
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Create a delivery request',
    description:
      'Allows farmers and cooperatives to request transportation for agricultural cargo.',
  })
  @ApiResponse({
    status: 201,
    description: 'Delivery request created successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid delivery request information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only farmers and cooperatives can create delivery requests.',
  })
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
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get my delivery requests',
  })
  @ApiResponse({
    status: 200,
    description: 'Your delivery requests retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  findMyDeliveryRequests(@Req() req: AuthenticatedRequest) {
    return this.transportService.findMyDeliveryRequests(
      req.user.id,
    );
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Get('requests/available')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get available delivery requests',
    description:
      'Allows transport providers to view delivery requests available for assignment.',
  })
  @ApiResponse({
    status: 200,
    description: 'Available delivery requests retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only transport providers can access this endpoint.',
  })
  findAvailableDeliveryRequests() {
    return this.transportService.findAvailableDeliveryRequests();
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Get('requests/assigned')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get assigned delivery requests',
    description:
      'Returns delivery requests assigned to the authenticated transport provider.',
  })
  @ApiResponse({
    status: 200,
    description: 'Assigned delivery requests retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  findAssignedDeliveryRequests(
    @Req() req: AuthenticatedRequest,
  ) {
    return this.transportService.findAssignedDeliveryRequests(
      req.user.id,
    );
  }

  @Roles(UserRole.TRANSPORT_PROVIDER)
  @Patch('requests/:id/status')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Update delivery request status',
    description:
      'Allows a transport provider to update the status of an assigned delivery request and provide an agreed price when applicable.',
  })
  @ApiParam({
    name: 'id',
    description: 'Delivery request ID',
    example: 'd1234567-89ab-4cde-8f01-234567890abc',
  })
  @ApiResponse({
    status: 200,
    description: 'Delivery request status updated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid delivery request status or agreed price.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only the assigned transport provider can update the request.',
  })
  @ApiResponse({
    status: 404,
    description: 'Delivery request not found.',
  })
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
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Cancel a delivery request',
    description:
      'Allows the farmer or cooperative that created a delivery request to cancel it.',
  })
  @ApiParam({
    name: 'id',
    description: 'Delivery request ID',
    example: 'd1234567-89ab-4cde-8f01-234567890abc',
  })
  @ApiResponse({
    status: 200,
    description: 'Delivery request cancelled successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Delivery request cannot be cancelled in its current state.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'You cannot cancel another user’s delivery request.',
  })
  @ApiResponse({
    status: 404,
    description: 'Delivery request not found.',
  })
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
