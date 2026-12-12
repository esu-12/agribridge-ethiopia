
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CommunityService } from './community.service';
import { CommunityController } from './community.controller';

import { CommunityAnnouncement } from './entities/community-announcement.entity/community-announcement.entity';

import { NotificationsModule } from '../notifications/notifications.module';

import { FarmerProfile } from '../farmers/entities/farmer-profile.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CommunityAnnouncement,
      FarmerProfile,
    ]),
    NotificationsModule,
  ],
  providers: [CommunityService],
  controllers: [CommunityController],
  exports: [CommunityService],
})
export class CommunityModule {}
