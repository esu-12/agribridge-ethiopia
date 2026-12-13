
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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';

import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CreateFarmerProfileDto } from './dto/create-farmer-profile.dto';
import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';
import { FarmersService } from './farmers.service';

type AuthenticatedRequest = Request & {
  user: {
    id: string;
    roles: UserRole[];
  };
};

@ApiTags('Farmers')
@ApiBearerAuth('JWT-auth')
@Controller('farmers/profile')
@Roles(UserRole.FARMER)
export class FarmersController {
  constructor(
    private readonly farmersService: FarmersService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Create or update farmer profile',
    description: 'Creates or updates the authenticated farmer profile.',
  })
  @ApiResponse({
    status: 201,
    description: 'Farmer profile created or updated successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only farmers can access this endpoint.',
  })
  createOrUpdate(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateFarmerProfileDto,
  ) {
    return this.farmersService.createOrUpdate(
      req.user.id,
      dto,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Get farmer profile',
    description: 'Returns the authenticated farmer profile.',
  })
  @ApiResponse({
    status: 200,
    description: 'Farmer profile retrieved successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Farmer profile not found.',
  })
  getProfile(@Req() req: AuthenticatedRequest) {
    return this.farmersService.findByUserId(req.user.id);
  }

  @Post('farms')
  @ApiOperation({
    summary: 'Register a farm',
    description: 'Creates a farm belonging to the authenticated farmer.',
  })
  @ApiResponse({
    status: 201,
    description: 'Farm created successfully.',
  })
  createFarm(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateFarmDto,
  ) {
    return this.farmersService.createFarm(
      req.user.id,
      dto,
    );
  }

  @Get('farms')
  @ApiOperation({
    summary: 'List farmer farms',
    description: 'Returns all farms belonging to the authenticated farmer.',
  })
  @ApiResponse({
    status: 200,
    description: 'Farmer farms retrieved successfully.',
  })
  getFarms(@Req() req: AuthenticatedRequest) {
    return this.farmersService.findFarmsByUserId(req.user.id);
  }

  @Patch('farms/:farmId')
  @ApiOperation({
    summary: 'Update a farm',
    description: 'Updates a farm owned by the authenticated farmer.',
  })
  @ApiParam({
    name: 'farmId',
    description: 'UUID of the farm to update.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Farm updated successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Farm not found.',
  })
  updateFarm(
    @Req() req: AuthenticatedRequest,
    @Param('farmId') farmId: string,
    @Body() dto: UpdateFarmDto,
  ) {
    return this.farmersService.updateFarm(
      req.user.id,
      farmId,
      dto,
    );
  }

  @Delete('farms/:farmId')
  @ApiOperation({
    summary: 'Delete a farm',
    description: 'Deletes a farm owned by the authenticated farmer.',
  })
  @ApiParam({
    name: 'farmId',
    description: 'UUID of the farm to delete.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Farm deleted successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Farm not found.',
  })
  deleteFarm(
    @Req() req: AuthenticatedRequest,
    @Param('farmId') farmId: string,
  ) {
    return this.farmersService.deleteFarm(
      req.user.id,
      farmId,
    );
  }
}
