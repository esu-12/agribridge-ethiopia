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
      ...dto,
      price: String(dto.price),
      currency: dto.currency ?? 'ETB',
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
      ...dto,
      ...(dto.price !== undefined && {
        price: String(dto.price),
      }),
    });

    return this.marketPricesRepository.save(marketPrice);
  }

  async remove(id: string): Promise<void> {
    const marketPrice = await this.findById(id);
    await this.marketPricesRepository.remove(marketPrice);
  }
}
