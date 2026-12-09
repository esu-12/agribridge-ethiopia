import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { Request } from 'express';

import { MarketplaceService } from './marketplace.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    roles: UserRole[];
  };
}

@Controller('marketplace/products')
export class MarketplaceController {
  constructor(
    private readonly marketplaceService: MarketplaceService,
  ) {}

  @Public()
  @Get()
  findAvailableProducts() {
    return this.marketplaceService.findAvailableProducts();
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Post()
  createProduct(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateProductDto,
  ) {
    return this.marketplaceService.createProduct(req.user.id, dto);
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Get('my')
  findMyProducts(@Req() req: AuthenticatedRequest) {
    return this.marketplaceService.findMyProducts(req.user.id);
  }

  @Public()
  @Get(':id')
  findProductById(@Param('id') id: string) {
    return this.marketplaceService.findProductById(id);
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Patch(':id')
  updateProduct(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.marketplaceService.updateProduct(
      req.user.id,
      id,
      dto,
    );
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Delete(':id')
  deleteProduct(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.marketplaceService.deleteProduct(req.user.id, id);
  }
}
