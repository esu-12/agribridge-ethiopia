
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { FarmerProfile } from './entities/farmer-profile.entity';
import { CreateFarmerProfileDto } from './dto/create-farmer-profile.dto';
import { Farm } from './entities/farm.entity';
import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';

@Injectable()
export class FarmersService {
  constructor(
    @InjectRepository(FarmerProfile)
    private readonly farmerProfilesRepository: Repository<FarmerProfile>,

    @InjectRepository(Farm)
    private readonly farmsRepository: Repository<Farm>,
  ) {}

  async createOrUpdate(
    userId: string,
    dto: CreateFarmerProfileDto,
  ): Promise<FarmerProfile> {
    const profileData = {
      ...(dto.farmName !== undefined && { farmName: dto.farmName }),
      ...(dto.region !== undefined && { region: dto.region }),
      ...(dto.zone !== undefined && { zone: dto.zone }),
      ...(dto.woreda !== undefined && { woreda: dto.woreda }),
      ...(dto.kebele !== undefined && { kebele: dto.kebele }),
      ...(dto.farmSizeHectares !== undefined && {
        farmSizeHectares: String(dto.farmSizeHectares),
      }),
      ...(dto.crops !== undefined && { crops: dto.crops }),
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

  async createFarm(
    userId: string,
    dto: CreateFarmDto,
  ): Promise<Farm> {
    const profile = await this.farmerProfilesRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Farmer profile not found');
    }

    const farm = this.farmsRepository.create({
      farmerProfileId: profile.id,
      name: dto.name,
      region: dto.region ?? null,
      zone: dto.zone ?? null,
      woreda: dto.woreda ?? null,
      kebele: dto.kebele ?? null,
      sizeHectares: String(dto.sizeHectares),
      latitude:
        dto.latitude === undefined ? null : String(dto.latitude),
      longitude:
        dto.longitude === undefined ? null : String(dto.longitude),
      crops: dto.crops ?? [],
    });

    return this.farmsRepository.save(farm);
  }

  async findFarmsByUserId(userId: string): Promise<Farm[]> {
    const profile = await this.farmerProfilesRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Farmer profile not found');
    }

    return this.farmsRepository.find({
      where: { farmerProfileId: profile.id },
      order: { createdAt: 'DESC' },
    });
  }

  async updateFarm(
    userId: string,
    farmId: string,
    dto: UpdateFarmDto,
  ): Promise<Farm> {
    const profile = await this.farmerProfilesRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Farmer profile not found');
    }

    const farm = await this.farmsRepository.findOne({
      where: {
        id: farmId,
        farmerProfileId: profile.id,
      },
    });

    if (!farm) {
      throw new NotFoundException('Farm not found');
    }

    if (dto.name !== undefined) farm.name = dto.name;
    if (dto.region !== undefined) farm.region = dto.region;
    if (dto.zone !== undefined) farm.zone = dto.zone;
    if (dto.woreda !== undefined) farm.woreda = dto.woreda;
    if (dto.kebele !== undefined) farm.kebele = dto.kebele;
    if (dto.sizeHectares !== undefined) {
      farm.sizeHectares = String(dto.sizeHectares);
    }
    if (dto.latitude !== undefined) {
      farm.latitude = String(dto.latitude);
    }
    if (dto.longitude !== undefined) {
      farm.longitude = String(dto.longitude);
    }
    if (dto.crops !== undefined) farm.crops = dto.crops;

    return this.farmsRepository.save(farm);
  }

  async deleteFarm(userId: string, farmId: string): Promise<void> {
    const profile = await this.farmerProfilesRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Farmer profile not found');
    }

    const farm = await this.farmsRepository.findOne({
      where: {
        id: farmId,
        farmerProfileId: profile.id,
      },
    });

    if (!farm) {
      throw new NotFoundException('Farm not found');
    }

    await this.farmsRepository.remove(farm);
  }
}
