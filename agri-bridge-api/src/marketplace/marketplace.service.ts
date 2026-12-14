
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
      name: dto.name,
      description: dto.description,
      category: dto.category,
      quantity: String(dto.quantity),
      unit: dto.unit,
      pricePerUnit: String(dto.pricePerUnit),
      ...(dto.region !== undefined && { region: dto.region }),
      ...(dto.zone !== undefined && { zone: dto.zone }),
      sellerId,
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
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.description !== undefined && {
        description: dto.description,
      }),
      ...(dto.category !== undefined && { category: dto.category }),
      ...(dto.quantity !== undefined && {
        quantity: String(dto.quantity),
      }),
      ...(dto.unit !== undefined && { unit: dto.unit }),
      ...(dto.pricePerUnit !== undefined && {
        pricePerUnit: String(dto.pricePerUnit),
      }),
      ...(dto.region !== undefined && { region: dto.region }),
      ...(dto.zone !== undefined && { zone: dto.zone }),
      ...(dto.status !== undefined && { status: dto.status }),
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
