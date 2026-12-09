
import {
  Body,
  Controller,
  Get,
  Post,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';

import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CreateFarmerProfileDto } from './dto/create-farmer-profile.dto';
import { FarmersService } from './farmers.service';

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
}
