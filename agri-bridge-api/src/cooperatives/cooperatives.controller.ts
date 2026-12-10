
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

import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { CreateCooperativeDto } from './dto/create-cooperative.dto';
import { UpdateCooperativeDto } from './dto/update-cooperative.dto';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { ReviewMembershipDto } from './dto/review-membership.dto';

import { CooperativesService } from './cooperatives.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    roles: UserRole[];
  };
}

@Controller('cooperatives')
export class CooperativesController {
  constructor(
    private readonly cooperativesService: CooperativesService,
  ) {}

  // Register a cooperative
  @Roles(UserRole.COOPERATIVE)
  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateCooperativeDto,
  ) {
    return this.cooperativesService.create(req.user.id, dto);
  }

  // List active cooperatives
  @Get()
  findAll() {
    return this.cooperativesService.findAll();
  }

  // List cooperatives managed by the current user
  @Roles(UserRole.COOPERATIVE)
  @Get('my')
  findMyCooperatives(@Req() req: AuthenticatedRequest) {
    return this.cooperativesService.findMyCooperatives(req.user.id);
  }

  // View the current user's membership records
  @Roles(UserRole.FARMER)
  @Get('memberships/my')
  findMyMemberships(@Req() req: AuthenticatedRequest) {
    return this.cooperativesService.findMyMemberships(req.user.id);
  }

  // Apply for membership
  @Roles(UserRole.FARMER)
  @Post('memberships')
  requestMembership(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateMembershipDto,
  ) {
    return this.cooperativesService.requestMembership(
      req.user.id,
      dto,
    );
  }

  // Leave an approved membership
  @Roles(UserRole.FARMER)
  @Patch('memberships/:id/leave')
  leaveMembership(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.cooperativesService.leaveMembership(
      req.user.id,
      id,
    );
  }

  // View membership applications for a managed cooperative
  @Roles(UserRole.COOPERATIVE)
  @Get(':id/memberships')
  findCooperativeMemberships(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.cooperativesService.findCooperativeMemberships(
      req.user.id,
      id,
    );
  }

  // Approve or reject a membership application
  @Roles(UserRole.COOPERATIVE)
  @Patch('memberships/:id/review')
  reviewMembership(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: ReviewMembershipDto,
  ) {
    return this.cooperativesService.reviewMembership(
      req.user.id,
      id,
      dto,
    );
  }

  // View one cooperative
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.cooperativesService.findById(id);
  }

  // Update a managed cooperative
  @Roles(UserRole.COOPERATIVE)
  @Patch(':id')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateCooperativeDto,
  ) {
    return this.cooperativesService.update(
      req.user.id,
      id,
      dto,
    );
  }
}
