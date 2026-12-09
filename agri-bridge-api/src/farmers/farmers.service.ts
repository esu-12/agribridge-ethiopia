
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { FarmerProfile } from './entities/farmer-profile.entity';
import { CreateFarmerProfileDto } from './dto/create-farmer-profile.dto';

@Injectable()
export class FarmersService {
  constructor(
    @InjectRepository(FarmerProfile)
    private readonly farmerProfilesRepository: Repository<FarmerProfile>,
  ) {}

  async createOrUpdate(
    userId: string,
    dto: CreateFarmerProfileDto,
  ): Promise<FarmerProfile> {
    const profileData = {
      ...dto,
      farmSizeHectares:
        dto.farmSizeHectares === undefined
          ? undefined
          : String(dto.farmSizeHectares),
    };

    let profile = await this.farmerProfilesRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      profile = this.farmerProfilesRepository.create({
        userId,
        ...profileData,
      });
    } else {
      Object.assign(profile, profileData);
    }

    return this.farmerProfilesRepository.save(profile);
  }

  async findByUserId(userId: string): Promise<FarmerProfile> {
    const profile = await this.farmerProfilesRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Farmer profile not found');
    }

    return profile;
  }
}
