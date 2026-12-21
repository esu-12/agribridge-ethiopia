import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CreateProfessionalApplicationDto } from './dto/create-professional-application.dto';
import { ListProfessionalApplicationsDto } from './dto/list-professional-applications.dto';
import { ReviewProfessionalApplicationDto } from './dto/review-professional-application.dto';
import { ProfessionalApplicationsService } from './professional-applications.service';

@ApiTags('Professional applications')
@Controller('professional-applications')
export class ProfessionalApplicationsController {
  constructor(private readonly service: ProfessionalApplicationsService) {}

  @Public()
  @Post()
  @ApiOperation({
    summary: 'Submit an application for a professional platform role',
  })
  submit(@Body() dto: CreateProfessionalApplicationDto) {
    return this.service.submit(dto);
  }

  @Get()
  @Roles(UserRole.REGIONAL_ADMIN, UserRole.NATIONAL_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'List professional role applications (administrators only)',
  })
  findAll(@Query() query: ListProfessionalApplicationsDto) {
    return this.service.findAll(query.status);
  }

  @Get(':id')
  @Roles(UserRole.REGIONAL_ADMIN, UserRole.NATIONAL_ADMIN)
  @ApiBearerAuth('JWT-auth')
  findById(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Patch(':id/review')
  @Roles(UserRole.REGIONAL_ADMIN, UserRole.NATIONAL_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Approve or reject a pending professional application',
  })
  review(
    @Param('id') id: string,
    @Body() dto: ReviewProfessionalApplicationDto,
    @Req() req: Request & { user: { id: string } },
  ) {
    return this.service.review(id, req.user.id, dto);
  }
}
