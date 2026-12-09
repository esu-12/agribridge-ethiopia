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
import type { Request } from 'express';

import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CreateFarmerProfileDto } from './dto/create-farmer-profile.dto';
import { FarmersService } from './farmers.service';
import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';

type AuthenticatedRequest = Request & {
  user: {
    id: string;
    roles: UserRole[];
  };
};

@Controller('farmers/profile')
@Roles(UserRole.FARMER)
export class FarmersController {
  constructor(private readonly farmersService: FarmersService) {}

  @Post()
  createOrUpdate(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateFarmerProfileDto,
  ) {
    return this.farmersService.createOrUpdate(req.user.id, dto);
  }

  @Get()
  getProfile(@Req() req: AuthenticatedRequest) {
    return this.farmersService.findByUserId(req.user.id);
  }

    @Post('farms')
    createFarm(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateFarmDto,
    ) {
    return this.farmersService.createFarm(req.user.id, dto);
    }

    @Get('farms')
    getFarms(@Req() req: AuthenticatedRequest) {
    return this.farmersService.findFarmsByUserId(req.user.id);
    }

  @Patch('farms/:farmId')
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
