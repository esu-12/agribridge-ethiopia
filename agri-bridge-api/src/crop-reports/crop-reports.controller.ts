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

import { CropReportsService } from './crop-reports.service';
import { CreateCropReportDto } from './dto/create-crop-report.dto';
import { ReviewCropReportDto } from './dto/review-crop-report.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    roles: UserRole[];
  };
}

@Controller('crop-reports')
export class CropReportsController {
  constructor(
    private readonly cropReportsService: CropReportsService,
  ) {}

  @Roles(UserRole.FARMER)
  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateCropReportDto,
  ) {
    return this.cropReportsService.create(req.user.id, dto);
  }

  @Roles(UserRole.FARMER)
  @Get('my')
  findMyReports(@Req() req: AuthenticatedRequest) {
    return this.cropReportsService.findMyReports(req.user.id);
  }

  @Roles(
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
    UserRole.REGIONAL_ADMIN,
    UserRole.NATIONAL_ADMIN,
  )
  @Get()
  findAll() {
    return this.cropReportsService.findAll();
  }

  @Roles(
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
    UserRole.REGIONAL_ADMIN,
    UserRole.NATIONAL_ADMIN,
  )
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.cropReportsService.findById(id);
  }

  @Roles(
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
    UserRole.REGIONAL_ADMIN,
    UserRole.NATIONAL_ADMIN,
  )
  @Patch(':id/review')
  review(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
    @Body() dto: ReviewCropReportDto,
  ) {
    return this.cropReportsService.review(id, req.user.id, dto);
  }
}
