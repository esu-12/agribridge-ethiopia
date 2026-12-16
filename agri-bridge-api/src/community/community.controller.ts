
import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Req,
} from '@nestjs/common';
import { Request } from 'express';

import { CommunityService } from './community.service';
import { CreateCommunityAnnouncementDto } from './dto/create-community-announcement.dto/create-community-announcement.dto';
import { UpdateCommunityAnnouncementDto } from './dto/update-community-announcement.dto/update-community-announcement.dto';

import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ApiBearerAuth } from '@nestjs/swagger';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    roles: UserRole[];
  };
}

const ANNOUNCEMENT_CREATORS = [
  UserRole.REGIONAL_ADMIN,
  UserRole.NATIONAL_ADMIN,
  UserRole.AGRICULTURAL_EXPERT,
  UserRole.EXTENSION_WORKER,
  UserRole.COOPERATIVE,
];

@ApiBearerAuth('JWT-auth')
@Controller('community/announcements')
export class CommunityController {
  constructor(
    private readonly communityService: CommunityService,
  ) {}

  @Public()
  @Get()
  findPublished(
    @Query('region') region?: string,
    @Query('zone') zone?: string,
  ) {
    return this.communityService.findPublished(region, zone);
  }

  @Roles(...ANNOUNCEMENT_CREATORS)
  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateCommunityAnnouncementDto,
  ) {
    return this.communityService.create(req.user.id, dto);
  }

  @Roles(...ANNOUNCEMENT_CREATORS)
  @Get('my')
  findMyAnnouncements(@Req() req: AuthenticatedRequest) {
    return this.communityService.findMyAnnouncements(req.user.id);
  }

  @Roles(...ANNOUNCEMENT_CREATORS)
  @Patch(':id')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateCommunityAnnouncementDto,
  ) {
    return this.communityService.update(
      req.user.id,
      id,
      dto,
    );
  }

  @Roles(...ANNOUNCEMENT_CREATORS)
  @Patch(':id/publish')
  publish(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.communityService.publish(req.user.id, id);
  }

  @Roles(...ANNOUNCEMENT_CREATORS)
  @Patch(':id/archive')
  archive(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.communityService.archive(req.user.id, id);
  }
}
