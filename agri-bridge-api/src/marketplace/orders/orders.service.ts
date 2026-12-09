import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { Product, ProductStatus } from '../entities/product.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { Order, OrderStatus } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  async create(buyerId: string, dto: CreateOrderDto): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const product = await manager.findOne(Product, {
        where: { id: dto.productId, status: ProductStatus.AVAILABLE },
        lock: { mode: 'pessimistic_write' },
      });

      if (!product) {
        throw new NotFoundException('Available product not found');
      }

      if (product.sellerId === buyerId) {
        throw new BadRequestException(
          'You cannot place an order for your own product',
        );
      }

      const requestedQuantity = dto.quantity;
      const availableQuantity = Number(product.quantity);

      if (requestedQuantity > availableQuantity) {
        throw new BadRequestException(
          'Requested quantity exceeds available stock',
        );
      }

      const pricePerUnit = Number(product.pricePerUnit);
      const totalPrice = requestedQuantity * pricePerUnit;

      const order = manager.create(Order, {
        productId: product.id,
        buyerId,
        sellerId: product.sellerId,
        quantity: requestedQuantity.toFixed(2),
        pricePerUnit: pricePerUnit.toFixed(2),
        totalPrice: totalPrice.toFixed(2),
        deliveryRegion: dto.deliveryRegion,
        deliveryZone: dto.deliveryZone ?? null,
        deliveryAddress: dto.deliveryAddress ?? null,
        notes: dto.notes ?? null,
        status: OrderStatus.PENDING,
      });

      product.quantity = (
        availableQuantity - requestedQuantity
      ).toFixed(2);

      if (Number(product.quantity) === 0) {
        product.status = ProductStatus.SOLD;
      }

      await manager.save(Product, product);
      return manager.save(Order, order);
    });
  }

  async findMyPurchases(buyerId: string): Promise<Order[]> {
    return this.ordersRepository.find({
      where: { buyerId },
      relations: {
        product: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findMySales(sellerId: string): Promise<Order[]> {
    return this.ordersRepository.find({
      where: { sellerId },
      relations: {
        product: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findByIdForBuyer(
    buyerId: string,
    orderId: string,
  ): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId, buyerId },
      relations: {
        product: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

   async updateStatusBySeller(
    sellerId: string,
    orderId: string,
    dto: UpdateOrderStatusDto,
  ): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const order = await manager.findOne(Order, {
        where: { id: orderId, sellerId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) {
        throw new NotFoundException('Order not found');
      }

      const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
        [OrderStatus.PENDING]: [
          OrderStatus.CONFIRMED,
          OrderStatus.REJECTED,
        ],
        [OrderStatus.CONFIRMED]: [
          OrderStatus.PROCESSING,
          OrderStatus.CANCELLED,
        ],
        [OrderStatus.PROCESSING]: [
          OrderStatus.READY_FOR_DELIVERY,
          OrderStatus.CANCELLED,
        ],
        [OrderStatus.READY_FOR_DELIVERY]: [
          OrderStatus.COMPLETED,
        ],
        [OrderStatus.COMPLETED]: [],
        [OrderStatus.CANCELLED]: [],
        [OrderStatus.REJECTED]: [],
      };

      if (!allowedTransitions[order.status].includes(dto.status)) {
        throw new BadRequestException(
          `Cannot change order status from ${order.status} to ${dto.status}`,
        );
      }

      if (
        dto.status === OrderStatus.REJECTED ||
        dto.status === OrderStatus.CANCELLED
      ) {
        const product = await manager.findOne(Product, {
          where: { id: order.productId },
          lock: { mode: 'pessimistic_write' },
        });

        if (product) {
          product.quantity = (
            Number(product.quantity) + Number(order.quantity)
          ).toFixed(2);

          if (product.status === ProductStatus.SOLD) {
            product.status = ProductStatus.AVAILABLE;
          }

          await manager.save(Product, product);
        }
      }

      order.status = dto.status;
      return manager.save(Order, order);
    });
  }
}
