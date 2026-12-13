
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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';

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

@ApiTags('Marketplace')
@Controller('marketplace/products')
export class MarketplaceController {
  constructor(
    private readonly marketplaceService: MarketplaceService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'List available products',
    description: 'Public endpoint for browsing available agricultural products.',
  })
  @ApiResponse({ status: 200, description: 'Available products returned successfully.' })
  findAvailableProducts() {
    return this.marketplaceService.findAvailableProducts();
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Post()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Create a product listing',
    description: 'Available to authenticated FARMER and COOPERATIVE accounts.',
  })
  @ApiResponse({ status: 201, description: 'Product created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid product data.' })
  @ApiResponse({ status: 401, description: 'Authentication required or token invalid.' })
  @ApiResponse({ status: 403, description: 'User role is not permitted to create products.' })
  createProduct(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateProductDto,
  ) {
    return this.marketplaceService.createProduct(req.user.id, dto);
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Get('my')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get my product listings',
    description: 'Returns product listings owned by the authenticated farmer or cooperative.',
  })
  @ApiResponse({ status: 200, description: 'User product listings returned successfully.' })
  @ApiResponse({ status: 401, description: 'Authentication required or token invalid.' })
  @ApiResponse({ status: 403, description: 'User role is not permitted to access this endpoint.' })
  findMyProducts(@Req() req: AuthenticatedRequest) {
    return this.marketplaceService.findMyProducts(req.user.id);
  }

  @Public()
  @Get(':id')
  @ApiOperation({
    summary: 'Get a product by ID',
    description: 'Public endpoint for viewing an individual product listing.',
  })
  @ApiParam({
    name: 'id',
    description: 'Product identifier.',
    example: 'product-123',
  })
  @ApiResponse({ status: 200, description: 'Product returned successfully.' })
  @ApiResponse({ status: 404, description: 'Product not found.' })
  findProductById(@Param('id') id: string) {
    return this.marketplaceService.findProductById(id);
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Patch(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Update a product listing',
    description: 'Updates a product owned by the authenticated farmer or cooperative.',
  })
  @ApiParam({
    name: 'id',
    description: 'Product identifier.',
    example: 'product-123',
  })
  @ApiResponse({ status: 200, description: 'Product updated successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid update data.' })
  @ApiResponse({ status: 401, description: 'Authentication required or token invalid.' })
  @ApiResponse({ status: 403, description: 'User role is not permitted to update this product.' })
  @ApiResponse({ status: 404, description: 'Product not found.' })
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
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Delete a product listing',
    description: 'Deletes a product owned by the authenticated farmer or cooperative.',
  })
  @ApiParam({
    name: 'id',
    description: 'Product identifier.',
    example: 'product-123',
  })
  @ApiResponse({ status: 200, description: 'Product deleted successfully.' })
  @ApiResponse({ status: 401, description: 'Authentication required or token invalid.' })
  @ApiResponse({ status: 403, description: 'User role is not permitted to delete this product.' })
  @ApiResponse({ status: 404, description: 'Product not found.' })
  deleteProduct(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.marketplaceService.deleteProduct(req.user.id, id);
  }
}
