import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { MarketPricesService } from './market-prices.service';
import { CreateMarketPriceDto } from './dto/create-market-price.dto';
import { UpdateMarketPriceDto } from './dto/update-market-price.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('market-prices')
export class MarketPricesController {
  constructor(
    private readonly marketPricesService: MarketPricesService,
  ) {}

  @Public()
  @Get()
  findAll() {
    return this.marketPricesService.findAll();
  }

  @Public()
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.marketPricesService.findById(id);
  }

  @Roles(
    UserRole.REGIONAL_ADMIN,
    UserRole.NATIONAL_ADMIN,
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
  )
  @Post()
  create(@Body() dto: CreateMarketPriceDto) {
    return this.marketPricesService.create(dto);
  }

  @Roles(
    UserRole.REGIONAL_ADMIN,
    UserRole.NATIONAL_ADMIN,
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
  )
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMarketPriceDto,
  ) {
    return this.marketPricesService.update(id, dto);
  }

  @Roles(
    UserRole.REGIONAL_ADMIN,
    UserRole.NATIONAL_ADMIN,
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
  )
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.marketPricesService.remove(id);
  }
}
