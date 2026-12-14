import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  AnnouncementPriority,
  AnnouncementStatus,
  CommunityAnnouncement,
} from './entities/community-announcement.entity/community-announcement.entity';

import { CreateCommunityAnnouncementDto } from './dto/create-community-announcement.dto/create-community-announcement.dto';

import { UpdateCommunityAnnouncementDto } from './dto/update-community-announcement.dto/update-community-announcement.dto';
import { FarmerProfile } from '../farmers/entities/farmer-profile.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';

@Injectable()
export class CommunityService {
  private readonly logger = new Logger(CommunityService.name);
  constructor(
    @InjectRepository(CommunityAnnouncement)
    private readonly announcementsRepository: Repository<CommunityAnnouncement>,

    @InjectRepository(FarmerProfile)
    private readonly farmerProfilesRepository: Repository<FarmerProfile>,

    private readonly notificationsService: NotificationsService,
  ) {}

  async create(
    userId: string,
    dto: CreateCommunityAnnouncementDto,
  ): Promise<CommunityAnnouncement> {
    if (dto.expiresAt && new Date(dto.expiresAt) <= new Date()) {
      throw new BadRequestException(
        'Expiration date must be in the future',
      );
    }

    const announcement = this.announcementsRepository.create({
      title: dto.title,
      content: dto.content,
      type: dto.type,
      priority: dto.priority ?? AnnouncementPriority.NORMAL,
      region: dto.region ?? null,
      zone: dto.zone ?? null,
      createdById: userId,
      status: AnnouncementStatus.DRAFT,
      publishedAt: null,
      expiresAt: dto.expiresAt
        ? new Date(dto.expiresAt)
        : null,
    });

    return this.announcementsRepository.save(announcement);
  }

  async findPublished(
    region?: string,
    zone?: string,
  ): Promise<CommunityAnnouncement[]> {
    const query = this.announcementsRepository
      .createQueryBuilder('announcement')
      .where('announcement.status = :status', {
        status: AnnouncementStatus.PUBLISHED,
      })
      .andWhere(
        '(announcement.expiresAt IS NULL OR announcement.expiresAt > :now)',
        { now: new Date() },
      );

    if (region) {
      query.andWhere(
        '(announcement.region IS NULL OR announcement.region = :region)',
        { region },
      );
    }

    if (zone) {
      query.andWhere(
        '(announcement.zone IS NULL OR announcement.zone = :zone)',
        { zone },
      );
    }

    return query
      .orderBy(
        `CASE
          WHEN announcement.priority = 'CRITICAL' THEN 4
          WHEN announcement.priority = 'HIGH' THEN 3
          WHEN announcement.priority = 'NORMAL' THEN 2
          WHEN announcement.priority = 'LOW' THEN 1
          ELSE 0
        END`,
        'DESC',
      )
      .addOrderBy('announcement.publishedAt', 'DESC')
      .getMany();
  }

  async findMyAnnouncements(
    userId: string,
  ): Promise<CommunityAnnouncement[]> {
    return this.announcementsRepository.find({
      where: { createdById: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(
    id: string,
  ): Promise<CommunityAnnouncement> {
    const announcement =
      await this.announcementsRepository.findOne({
        where: { id },
      });

    if (!announcement) {
      throw new NotFoundException('Announcement not found');
    }

    return announcement;
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateCommunityAnnouncementDto,
  ): Promise<CommunityAnnouncement> {
    const announcement = await this.findById(id);

    if (announcement.createdById !== userId) {
      throw new ForbiddenException(
        'You cannot update this announcement',
      );
    }

    if (announcement.status !== AnnouncementStatus.DRAFT) {
      throw new ForbiddenException(
        'Only draft announcements can be updated',
      );
    }

    if (dto.expiresAt && new Date(dto.expiresAt) <= new Date()) {
      throw new BadRequestException(
        'Expiration date must be in the future',
      );
    }

    Object.assign(announcement, {
      ...(dto.title !== undefined && { title: dto.title }),
      ...(dto.content !== undefined && { content: dto.content }),
      ...(dto.type !== undefined && { type: dto.type }),
      ...(dto.priority !== undefined && {
        priority: dto.priority,
      }),
      ...(dto.region !== undefined && { region: dto.region }),
      ...(dto.zone !== undefined && { zone: dto.zone }),
      ...(dto.expiresAt !== undefined && {
        expiresAt: new Date(dto.expiresAt),
      }),
    });

    return this.announcementsRepository.save(announcement);
  }

  async publish(
    userId: string,
    id: string,
  ): Promise<CommunityAnnouncement> {
    const announcement = await this.findById(id);

    if (announcement.createdById !== userId) {
      throw new ForbiddenException(
        'You cannot publish this announcement',
      );
    }

    if (announcement.status !== AnnouncementStatus.DRAFT) {
      throw new ForbiddenException(
        'Only draft announcements can be published',
      );
    }

    if (
      announcement.expiresAt &&
      announcement.expiresAt <= new Date()
    ) {
      throw new BadRequestException(
        'This announcement has expired',
      );
    }

    announcement.status = AnnouncementStatus.PUBLISHED;
    announcement.publishedAt = new Date();

    const publishedAnnouncement =
      await this.announcementsRepository.save(announcement);

    try {
      await this.notifyTargetedFarmers(publishedAnnouncement);
    } catch (error) {
      this.logger.error(
        `Announcement ${publishedAnnouncement.id} was published, but notification delivery failed`,
        error instanceof Error ? error.stack : String(error),
      );
    }

    return publishedAnnouncement;
  }

  async archive(
    userId: string,
    id: string,
  ): Promise<CommunityAnnouncement> {
    const announcement = await this.findById(id);

    if (announcement.createdById !== userId) {
      throw new ForbiddenException(
        'You cannot archive this announcement',
      );
    }

    if (announcement.status !== AnnouncementStatus.PUBLISHED) {
      throw new ForbiddenException(
        'Only published announcements can be archived',
      );
    }

    announcement.status = AnnouncementStatus.ARCHIVED;

    return this.announcementsRepository.save(announcement);
  }

  private async notifyTargetedFarmers(
    announcement: CommunityAnnouncement,
  ): Promise<void> {
    const query = this.farmerProfilesRepository
      .createQueryBuilder('profile')
      .select('profile.userId', 'userId');

    if (announcement.region) {
      query.andWhere('profile.region = :region', {
        region: announcement.region,
      });
    }

    if (announcement.zone) {
      query.andWhere('profile.zone = :zone', {
        zone: announcement.zone,
      });
    }

    const farmers = await query.getRawMany<{
      userId: string;
    }>();

    const notificationType =
      announcement.type === 'DISEASE_OUTBREAK'
        ? NotificationType.DISEASE_OUTBREAK
        : announcement.type === 'WEATHER_ADVISORY'
          ? NotificationType.WEATHER_ADVISORY
          : NotificationType.COMMUNITY_ANNOUNCEMENT;

    await Promise.all(
      farmers.map((farmer) =>
        this.notificationsService.create({
          userId: farmer.userId,
          type: notificationType,
          title: announcement.title,
          message: announcement.content,
        }),
      ),
    );
  }
}
