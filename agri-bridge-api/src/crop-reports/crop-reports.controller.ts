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

@ApiTags('Crop Reports')
@ApiBearerAuth('JWT-auth')
@Controller('crop-reports')
export class CropReportsController {
  constructor(
    private readonly cropReportsService: CropReportsService,
  ) {}

  @Roles(UserRole.FARMER)
  @Post()
  @ApiOperation({
    summary: 'Submit a crop report',
    description: 'Allows a farmer to report a suspected crop disease, pest, or other agricultural issue.',
  })
  @ApiResponse({
    status: 201,
    description: 'Crop report successfully submitted.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid crop report data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only farmers can submit crop reports.',
  })
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateCropReportDto,
  ) {
    return this.cropReportsService.create(req.user.id, dto);
  }

  @Roles(UserRole.FARMER)
  @Get('my')
  @ApiOperation({
    summary: 'Get my crop reports',
    description: 'Returns crop reports submitted by the authenticated farmer.',
  })
  @ApiResponse({
    status: 200,
    description: 'Farmer crop reports retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only farmers can access this endpoint.',
  })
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
  @ApiOperation({
    summary: 'Get all crop reports',
    description: 'Allows agricultural experts, extension workers, and administrators to retrieve crop reports.',
  })
  @ApiResponse({
    status: 200,
    description: 'Crop reports retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Insufficient permissions to access crop reports.',
  })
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
  @ApiOperation({
    summary: 'Get a crop report by ID',
    description: 'Retrieves the details of a specific crop report.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique crop report ID.',
    example: 'report-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Crop report retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Insufficient permissions to access this crop report.',
  })
  @ApiResponse({
    status: 404,
    description: 'Crop report not found.',
  })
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
  @ApiOperation({
    summary: 'Review a crop report',
    description: 'Allows authorized agricultural experts, extension workers, and administrators to update the report status and provide expert recommendations.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique crop report ID to review.',
    example: 'report-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Crop report reviewed successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid review data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Insufficient permissions to review this crop report.',
  })
  @ApiResponse({
    status: 404,
    description: 'Crop report not found.',
  })
  review(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
    @Body() dto: ReviewCropReportDto,
  ) {
    return this.cropReportsService.review(id, req.user.id, dto);
  }
}