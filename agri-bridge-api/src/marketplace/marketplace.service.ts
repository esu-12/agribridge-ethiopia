import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  Product,
  ProductStatus,
} from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class MarketplaceService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  async createProduct(
    sellerId: string,
    dto: CreateProductDto,
  ): Promise<Product> {
    const product = this.productsRepository.create({
      ...dto,
      sellerId,
      quantity: String(dto.quantity),
      pricePerUnit: String(dto.pricePerUnit),
      status: ProductStatus.AVAILABLE,
    });

    return this.productsRepository.save(product);
  }

  async findAvailableProducts(): Promise<Product[]> {
    return this.productsRepository.find({
      where: { status: ProductStatus.AVAILABLE },
      order: { createdAt: 'DESC' },
    });
  }

  async findMyProducts(sellerId: string): Promise<Product[]> {
    return this.productsRepository.find({
      where: { sellerId },
      order: { createdAt: 'DESC' },
    });
  }

  async findProductById(id: string): Promise<Product> {
    const product = await this.productsRepository.findOne({
      where: { id, status: ProductStatus.AVAILABLE },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async updateProduct(
    sellerId: string,
    id: string,
    dto: UpdateProductDto,
  ): Promise<Product> {
    const product = await this.productsRepository.findOne({
      where: { id, sellerId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    Object.assign(product, {
      ...dto,
      ...(dto.quantity !== undefined && {
        quantity: String(dto.quantity),
      }),
      ...(dto.pricePerUnit !== undefined && {
        pricePerUnit: String(dto.pricePerUnit),
      }),
    });

    return this.productsRepository.save(product);
  }

  async deleteProduct(sellerId: string, id: string): Promise<void> {
    const product = await this.productsRepository.findOne({
      where: { id, sellerId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.productsRepository.remove(product);
  }
}
