
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { MarketPricesService } from './market-prices.service';
import { CreateMarketPriceDto } from './dto/create-market-price.dto';
import { UpdateMarketPriceDto } from './dto/update-market-price.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Market Prices')
@Controller('market-prices')
export class MarketPricesController {
  constructor(
    private readonly marketPricesService: MarketPricesService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'List market prices',
    description: 'Public endpoint for viewing recorded agricultural commodity prices.',
  })
  @ApiResponse({
    status: 200,
    description: 'Market prices returned successfully.',
  })
  findAll() {
    return this.marketPricesService.findAll();
  }

  @Public()
  @Get(':id')
  @ApiOperation({
    summary: 'Get a market price by ID',
    description: 'Public endpoint for retrieving an individual market price record.',
  })
  @ApiParam({
    name: 'id',
    description: 'Market price record identifier.',
    example: 'market-price-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Market price returned successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Market price record not found.',
  })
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
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Create a market price record',
    description: 'Restricted to REGIONAL_ADMIN, NATIONAL_ADMIN, AGRICULTURAL_EXPERT, and EXTENSION_WORKER accounts.',
  })
  @ApiResponse({
    status: 201,
    description: 'Market price record created successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid market price data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required or token invalid.',
  })
  @ApiResponse({
    status: 403,
    description: 'User role is not permitted to create market prices.',
  })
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
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Update a market price record',
    description: 'Updates an existing record. Restricted to REGIONAL_ADMIN, NATIONAL_ADMIN, AGRICULTURAL_EXPERT, and EXTENSION_WORKER accounts.',
  })
  @ApiParam({
    name: 'id',
    description: 'Market price record identifier.',
    example: 'market-price-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Market price record updated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid update data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required or token invalid.',
  })
  @ApiResponse({
    status: 403,
    description: 'User role is not permitted to update market prices.',
  })
  @ApiResponse({
    status: 404,
    description: 'Market price record not found.',
  })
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
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Delete a market price record',
    description: 'Restricted to REGIONAL_ADMIN, NATIONAL_ADMIN, AGRICULTURAL_EXPERT, and EXTENSION_WORKER accounts.',
  })
  @ApiParam({
    name: 'id',
    description: 'Market price record identifier.',
    example: 'market-price-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Market price record deleted successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required or token invalid.',
  })
  @ApiResponse({
    status: 403,
    description: 'User role is not permitted to delete market prices.',
  })
  @ApiResponse({
    status: 404,
    description: 'Market price record not found.',
  })
  remove(@Param('id') id: string) {
    return this.marketPricesService.remove(id);
  }
}
