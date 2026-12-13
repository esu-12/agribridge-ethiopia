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

@ApiTags('Cooperatives')
@ApiBearerAuth('JWT-auth')
@Controller('cooperatives')
export class CooperativesController {
  constructor(
    private readonly cooperativesService: CooperativesService,
  ) {}

  @Roles(UserRole.COOPERATIVE)
  @Post()
  @ApiOperation({
    summary: 'Register a cooperative',
    description:
      'Allows a cooperative user to register a cooperative organization.',
  })
  @ApiResponse({
    status: 201,
    description: 'Cooperative registered successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid cooperative information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only cooperative users can register a cooperative.',
  })
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateCooperativeDto,
  ) {
    return this.cooperativesService.create(req.user.id, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all active cooperatives',
    description: 'Returns the list of active cooperatives.',
  })
  @ApiResponse({
    status: 200,
    description: 'Active cooperatives retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  findAll() {
    return this.cooperativesService.findAll();
  }

  @Roles(UserRole.COOPERATIVE)
  @Get('my')
  @ApiOperation({
    summary: 'Get my cooperatives',
    description:
      'Returns cooperatives managed by the authenticated cooperative user.',
  })
  @ApiResponse({
    status: 200,
    description: 'Your cooperatives retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only cooperative users can access this endpoint.',
  })
  findMyCooperatives(@Req() req: AuthenticatedRequest) {
    return this.cooperativesService.findMyCooperatives(req.user.id);
  }

  @Roles(UserRole.FARMER)
  @Get('memberships/my')
  @ApiOperation({
    summary: 'Get my cooperative memberships',
    description:
      'Returns the authenticated farmer’s cooperative membership records.',
  })
  @ApiResponse({
    status: 200,
    description: 'Your memberships retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only farmers can access this endpoint.',
  })
  findMyMemberships(@Req() req: AuthenticatedRequest) {
    return this.cooperativesService.findMyMemberships(req.user.id);
  }

  @Roles(UserRole.FARMER)
  @Post('memberships')
  @ApiOperation({
    summary: 'Apply for cooperative membership',
    description:
      'Allows a farmer to submit a membership application to a cooperative.',
  })
  @ApiResponse({
    status: 201,
    description: 'Membership application submitted successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid membership application or duplicate application.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only farmers can apply for membership.',
  })
  @ApiResponse({
    status: 404,
    description: 'Cooperative not found.',
  })
  requestMembership(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateMembershipDto,
  ) {
    return this.cooperativesService.requestMembership(
      req.user.id,
      dto,
    );
  }

  @Roles(UserRole.FARMER)
  @Patch('memberships/:id/leave')
  @ApiOperation({
    summary: 'Leave a cooperative membership',
    description:
      'Allows a farmer to leave an approved cooperative membership.',
  })
  @ApiParam({
    name: 'id',
    description: 'Membership record ID',
    example: 'd1234567-89ab-4cde-8f01-234567890abc',
  })
  @ApiResponse({
    status: 200,
    description: 'Cooperative membership left successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Membership cannot be left in its current state.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'You cannot leave another farmer’s membership.',
  })
  @ApiResponse({
    status: 404,
    description: 'Membership not found.',
  })
  leaveMembership(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.cooperativesService.leaveMembership(
      req.user.id,
      id,
    );
  }

  @Roles(UserRole.COOPERATIVE)
  @Get(':id/memberships')
  @ApiOperation({
    summary: 'Get cooperative membership applications',
    description:
      'Returns membership applications for a cooperative managed by the authenticated user.',
  })
  @ApiParam({
    name: 'id',
    description: 'Cooperative ID',
    example: 'c1234567-89ab-4cde-8f01-234567890abc',
  })
  @ApiResponse({
    status: 200,
    description: 'Cooperative membership applications retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'You cannot access memberships for this cooperative.',
  })
  @ApiResponse({
    status: 404,
    description: 'Cooperative not found.',
  })
  findCooperativeMemberships(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.cooperativesService.findCooperativeMemberships(
      req.user.id,
      id,
    );
  }

  @Roles(UserRole.COOPERATIVE)
  @Patch('memberships/:id/review')
  @ApiOperation({
    summary: 'Approve or reject a membership application',
    description:
      'Allows a cooperative user to approve or reject a farmer’s membership application.',
  })
  @ApiParam({
    name: 'id',
    description: 'Membership record ID',
    example: 'd1234567-89ab-4cde-8f01-234567890abc',
  })
  @ApiResponse({
    status: 200,
    description: 'Membership application reviewed successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid membership decision or application state.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'You cannot review this membership application.',
  })
  @ApiResponse({
    status: 404,
    description: 'Membership not found.',
  })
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

  @Get(':id')
  @ApiOperation({
    summary: 'Get a cooperative by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Cooperative ID',
    example: 'c1234567-89ab-4cde-8f01-234567890abc',
  })
  @ApiResponse({
    status: 200,
    description: 'Cooperative retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 404,
    description: 'Cooperative not found.',
  })
  findById(@Param('id') id: string) {
    return this.cooperativesService.findById(id);
  }

  @Roles(UserRole.COOPERATIVE)
  @Patch(':id')
  @ApiOperation({
    summary: 'Update a cooperative',
    description:
      'Allows a cooperative user to update a cooperative they manage.',
  })
  @ApiParam({
    name: 'id',
    description: 'Cooperative ID',
    example: 'c1234567-89ab-4cde-8f01-234567890abc',
  })
  @ApiResponse({
    status: 200,
    description: 'Cooperative updated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid cooperative update information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'You cannot update this cooperative.',
  })
  @ApiResponse({
    status: 404,
    description: 'Cooperative not found.',
  })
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
