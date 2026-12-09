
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

import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { CreateAgriculturalInputDto } from './dto/create-agricultural-input.dto';
import { UpdateAgriculturalInputDto } from './dto/update-agricultural-input.dto';
import { UpdateAgriculturalInputStatusDto } from './dto/update-agricultural-input-status.dto';
import { AgriculturalInputsService } from './agricultural-inputs.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    roles: UserRole[];
  };
}

@Controller('agricultural-inputs')
export class AgriculturalInputsController {
  constructor(
    private readonly agriculturalInputsService: AgriculturalInputsService,
  ) {}

  @Public()
  @Get()
  findAll() {
    return this.agriculturalInputsService.findAll();
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Get('my')
  findMyListings(@Req() req: AuthenticatedRequest) {
    return this.agriculturalInputsService.findMyListings(req.user.id);
  }

  @Public()
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.agriculturalInputsService.findById(id);
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateAgriculturalInputDto,
  ) {
    return this.agriculturalInputsService.create(req.user.id, dto);
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Patch(':id')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateAgriculturalInputDto,
  ) {
    return this.agriculturalInputsService.update(req.user.id, id, dto);
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Patch(':id/status')
  updateStatus(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateAgriculturalInputStatusDto,
  ) {
    return this.agriculturalInputsService.updateStatus(
      req.user.id,
      id,
      dto,
    );
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Delete(':id')
  remove(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.agriculturalInputsService.remove(req.user.id, id);
  }
}
