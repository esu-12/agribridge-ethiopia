
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { User } from '../users/entities/user.entity';
import { Cooperative } from './entities/cooperative.entity';
import {
  CooperativeMembership,
  MembershipStatus,
} from './entities/cooperative-membership.entity';

import { CreateCooperativeDto } from './dto/create-cooperative.dto';
import { UpdateCooperativeDto } from './dto/update-cooperative.dto';
import { CreateMembershipDto } from './dto/create-membership.dto';
import {
  MembershipDecision,
  ReviewMembershipDto,
} from './dto/review-membership.dto';

@Injectable()
export class CooperativesService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Cooperative)
    private readonly cooperativesRepository: Repository<Cooperative>,

    @InjectRepository(CooperativeMembership)
    private readonly membershipsRepository: Repository<CooperativeMembership>,
  ) {}

  // Register a cooperative
  async create(
    userId: string,
    dto: CreateCooperativeDto,
  ): Promise<Cooperative> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.cooperativesRepository.findOne({
      where: { registrationNumber: dto.registrationNumber },
    });

    if (existing) {
      throw new ConflictException(
        'A cooperative with this registration number already exists',
      );
    }

    const cooperative = this.cooperativesRepository.create({
      name: dto.name,
      registrationNumber: dto.registrationNumber,
      description: dto.description ?? null,
      region: dto.region,
      zone: dto.zone ?? null,
      woreda: dto.woreda ?? null,
      kebele: dto.kebele ?? null,
      contactPhone: dto.contactPhone ?? null,
      contactEmail: dto.contactEmail ?? null,
      createdById: userId,
    });

    return this.cooperativesRepository.save(cooperative);
  }

  // List active cooperatives
  async findAll(): Promise<Cooperative[]> {
    return this.cooperativesRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  // Find one active cooperative
  async findById(id: string): Promise<Cooperative> {
    const cooperative = await this.cooperativesRepository.findOne({
      where: { id, isActive: true },
    });

    if (!cooperative) {
      throw new NotFoundException('Cooperative not found');
    }

    return cooperative;
  }

  // Find cooperatives managed by the current user
  async findMyCooperatives(userId: string): Promise<Cooperative[]> {
    return this.cooperativesRepository.find({
      where: { createdById: userId },
      order: { createdAt: 'DESC' },
    });
  }

  // Update a cooperative profile
  async update(
    userId: string,
    cooperativeId: string,
    dto: UpdateCooperativeDto,
  ): Promise<Cooperative> {
    const cooperative = await this.cooperativesRepository.findOne({
      where: { id: cooperativeId },
    });

    if (!cooperative) {
      throw new NotFoundException('Cooperative not found');
    }

    if (cooperative.createdById !== userId) {
      throw new ForbiddenException(
        'You can only update cooperatives you manage',
      );
    }

    if (
      dto.registrationNumber &&
      dto.registrationNumber !== cooperative.registrationNumber
    ) {
      const existing = await this.cooperativesRepository.findOne({
        where: { registrationNumber: dto.registrationNumber },
      });

      if (existing) {
        throw new ConflictException(
          'A cooperative with this registration number already exists',
        );
      }
    }

    Object.assign(cooperative, dto);

    return this.cooperativesRepository.save(cooperative);
  }

  // Apply for cooperative membership
  async requestMembership(
    farmerId: string,
    dto: CreateMembershipDto,
  ): Promise<CooperativeMembership> {
    await this.findById(dto.cooperativeId);

    const existingMembership = await this.membershipsRepository.findOne({
      where: {
        farmerId,
        cooperativeId: dto.cooperativeId,
        status: In([
          MembershipStatus.PENDING,
          MembershipStatus.APPROVED,
        ]),
      },
    });

    if (existingMembership) {
      throw new ConflictException(
        'You already have an active membership or pending application',
      );
    }

    const membership = this.membershipsRepository.create({
      farmerId,
      cooperativeId: dto.cooperativeId,
      notes: dto.notes ?? null,
      status: MembershipStatus.PENDING,
    });

    try {
      return await this.membershipsRepository.save(membership);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        throw new ConflictException(
          'You already have an active membership or pending application',
        );
      }

      throw error;
    }
  }

  // View the current farmer's membership records
  async findMyMemberships(
    farmerId: string,
  ): Promise<CooperativeMembership[]> {
    return this.membershipsRepository.find({
      where: { farmerId },
      relations: { cooperative: true },
      order: { createdAt: 'DESC' },
    });
  }

  // View membership applications for a managed cooperative
  async findCooperativeMemberships(
    userId: string,
    cooperativeId: string,
  ): Promise<CooperativeMembership[]> {
    const cooperative = await this.cooperativesRepository.findOne({
      where: { id: cooperativeId },
    });

    if (!cooperative) {
      throw new NotFoundException('Cooperative not found');
    }

    if (cooperative.createdById !== userId) {
      throw new ForbiddenException(
        'You can only manage memberships for your cooperatives',
      );
    }

    return this.membershipsRepository.find({
      where: { cooperativeId },
      relations: { farmer: true },
      order: { createdAt: 'DESC' },
    });
  }

  // Approve or reject a pending membership application
  async reviewMembership(
    userId: string,
    membershipId: string,
    dto: ReviewMembershipDto,
  ): Promise<CooperativeMembership> {
    const membership = await this.membershipsRepository.findOne({
      where: { id: membershipId },
      relations: { cooperative: true },
    });

    if (!membership) {
      throw new NotFoundException('Membership application not found');
    }

    if (membership.cooperative.createdById !== userId) {
      throw new ForbiddenException(
        'You can only review applications for your cooperatives',
      );
    }

    if (membership.status !== MembershipStatus.PENDING) {
      throw new ConflictException(
        'Only pending membership applications can be reviewed',
      );
    }

    membership.status =
      dto.status === MembershipDecision.APPROVED
        ? MembershipStatus.APPROVED
        : MembershipStatus.REJECTED;

    if (dto.status === MembershipDecision.APPROVED) {
      membership.joinedAt = new Date().toISOString().slice(0, 10);
    }

    if (dto.notes !== undefined) {
      membership.notes = dto.notes;
    }

    return this.membershipsRepository.save(membership);
  }

  // Leave an approved cooperative membership
  async leaveMembership(
    farmerId: string,
    membershipId: string,
  ): Promise<CooperativeMembership> {
    const membership = await this.membershipsRepository.findOne({
      where: { id: membershipId, farmerId },
    });

    if (!membership) {
      throw new NotFoundException('Membership not found');
    }

    if (membership.status !== MembershipStatus.APPROVED) {
      throw new ConflictException(
        'Only approved memberships can be left',
      );
    }

    membership.status = MembershipStatus.LEFT;

    return this.membershipsRepository.save(membership);
  }
}
