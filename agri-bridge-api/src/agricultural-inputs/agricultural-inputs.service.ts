
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  AgriculturalInput,
  AgriculturalInputStatus,
} from './entities/agricultural-input.entity';
import { CreateAgriculturalInputDto } from './dto/create-agricultural-input.dto';
import { UpdateAgriculturalInputDto } from './dto/update-agricultural-input.dto';
import { UpdateAgriculturalInputStatusDto } from './dto/update-agricultural-input-status.dto';

@Injectable()
export class AgriculturalInputsService {
  constructor(
    @InjectRepository(AgriculturalInput)
    private readonly agriculturalInputsRepository: Repository<AgriculturalInput>,
  ) {}

  async create(
    supplierId: string,
    dto: CreateAgriculturalInputDto,
  ): Promise<AgriculturalInput> {
    const agriculturalInput = this.agriculturalInputsRepository.create({
      ...dto,
      supplierId,
      currency: 'ETB',
      status: AgriculturalInputStatus.AVAILABLE,
      description: dto.description ?? null,
      zone: dto.zone ?? null,
      quantity: dto.quantity.toString(),
      pricePerUnit: dto.pricePerUnit.toString(),
    });

    return this.agriculturalInputsRepository.save(agriculturalInput);
  }

  async findAll(): Promise<AgriculturalInput[]> {
    return this.agriculturalInputsRepository.find({
      where: { status: AgriculturalInputStatus.AVAILABLE },
      relations: { supplier: true },
      select: {
        id: true,
        supplierId: true,
        category: true,
        name: true,
        description: true,
        quantity: true,
        unit: true,
        pricePerUnit: true,
        currency: true,
        region: true,
        zone: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        supplier: {
          id: true,
          fullName: true,
        },
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<AgriculturalInput> {
    const agriculturalInput =
      await this.agriculturalInputsRepository.findOne({
        where: { id, status: AgriculturalInputStatus.AVAILABLE },
        relations: { supplier: true },
        select: {
          id: true,
          supplierId: true,
          category: true,
          name: true,
          description: true,
          quantity: true,
          unit: true,
          pricePerUnit: true,
          currency: true,
          region: true,
          zone: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          supplier: {
            id: true,
            fullName: true,
          },
        },
      });

    if (!agriculturalInput) {
      throw new NotFoundException('Agricultural input not found');
    }

    return agriculturalInput;
  }

  async findMyListings(supplierId: string): Promise<AgriculturalInput[]> {
    return this.agriculturalInputsRepository.find({
      where: { supplierId },
      order: { createdAt: 'DESC' },
    });
  }

  async update(
    supplierId: string,
    id: string,
    dto: UpdateAgriculturalInputDto,
  ): Promise<AgriculturalInput> {
    const agriculturalInput =
      await this.agriculturalInputsRepository.findOne({
        where: { id },
      });

    if (!agriculturalInput) {
      throw new NotFoundException('Agricultural input not found');
    }

    if (agriculturalInput.supplierId !== supplierId) {
      throw new ForbiddenException(
        'You can only update your own agricultural input listings',
      );
    }

    Object.assign(agriculturalInput, {
      ...dto,
      quantity:
        dto.quantity !== undefined
          ? dto.quantity.toString()
          : agriculturalInput.quantity,
      pricePerUnit:
        dto.pricePerUnit !== undefined
          ? dto.pricePerUnit.toString()
          : agriculturalInput.pricePerUnit,
    });

    return this.agriculturalInputsRepository.save(agriculturalInput);
  }

  async updateStatus(
    supplierId: string,
    id: string,
    dto: UpdateAgriculturalInputStatusDto,
  ): Promise<AgriculturalInput> {
    const agriculturalInput =
      await this.agriculturalInputsRepository.findOne({
        where: { id },
      });

    if (!agriculturalInput) {
      throw new NotFoundException('Agricultural input not found');
    }

    if (agriculturalInput.supplierId !== supplierId) {
      throw new ForbiddenException(
        'You can only change the status of your own listings',
      );
    }

    agriculturalInput.status = dto.status;

    return this.agriculturalInputsRepository.save(agriculturalInput);
  }

  async remove(supplierId: string, id: string): Promise<void> {
    const agriculturalInput =
      await this.agriculturalInputsRepository.findOne({
        where: { id },
      });

    if (!agriculturalInput) {
      throw new NotFoundException('Agricultural input not found');
    }

    if (agriculturalInput.supplierId !== supplierId) {
      throw new ForbiddenException(
        'You can only delete your own agricultural input listings',
      );
    }

    await this.agriculturalInputsRepository.remove(agriculturalInput);
  }
}
