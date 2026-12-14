
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MarketPrice } from './entities/market-price.entity';
import { CreateMarketPriceDto } from './dto/create-market-price.dto';
import { UpdateMarketPriceDto } from './dto/update-market-price.dto';

@Injectable()
export class MarketPricesService {
  constructor(
    @InjectRepository(MarketPrice)
    private readonly marketPricesRepository: Repository<MarketPrice>,
  ) {}

  async create(dto: CreateMarketPriceDto): Promise<MarketPrice> {
    const marketPrice = this.marketPricesRepository.create({
      commodity: dto.commodity,
      marketName: dto.marketName,
      region: dto.region,
      ...(dto.zone !== undefined && { zone: dto.zone }),
      price: String(dto.price),
      currency: dto.currency ?? 'ETB',
      unit: dto.unit,
      recordedAt: dto.recordedAt,
    });

    return this.marketPricesRepository.save(marketPrice);
  }

  async findAll(): Promise<MarketPrice[]> {
    return this.marketPricesRepository.find({
      order: { recordedAt: 'DESC', createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<MarketPrice> {
    const marketPrice = await this.marketPricesRepository.findOne({
      where: { id },
    });

    if (!marketPrice) {
      throw new NotFoundException('Market price record not found');
    }

    return marketPrice;
  }

  async update(
    id: string,
    dto: UpdateMarketPriceDto,
  ): Promise<MarketPrice> {
    const marketPrice = await this.findById(id);

    Object.assign(marketPrice, {
      ...(dto.commodity !== undefined && { commodity: dto.commodity }),
      ...(dto.marketName !== undefined && { marketName: dto.marketName }),
      ...(dto.region !== undefined && { region: dto.region }),
      ...(dto.zone !== undefined && { zone: dto.zone }),
      ...(dto.price !== undefined && { price: String(dto.price) }),
      ...(dto.currency !== undefined && { currency: dto.currency }),
      ...(dto.unit !== undefined && { unit: dto.unit }),
      ...(dto.recordedAt !== undefined && { recordedAt: dto.recordedAt }),
    });

    return this.marketPricesRepository.save(marketPrice);
  }

  async remove(id: string): Promise<void> {
    const marketPrice = await this.findById(id);
    await this.marketPricesRepository.remove(marketPrice);
  }
}
