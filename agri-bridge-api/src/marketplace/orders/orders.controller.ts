import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { Request } from 'express';

import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrdersService } from './orders.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
  };
}

@Controller('marketplace/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.BUYER)
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateOrderDto,
  ) {
    return this.ordersService.create(req.user.id, dto);
  }

  @Get('purchases')
  @Roles(UserRole.BUYER)
  findMyPurchases(@Req() req: AuthenticatedRequest) {
    return this.ordersService.findMyPurchases(req.user.id);
  }

  @Get('sales')
  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  findMySales(@Req() req: AuthenticatedRequest) {
    return this.ordersService.findMySales(req.user.id);
  }

  @Get(':id')
  @Roles(UserRole.BUYER)
  findById(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.ordersService.findByIdForBuyer(req.user.id, id);
  }

  @Patch(':id/status')
  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  updateStatus(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatusBySeller(
      req.user.id,
      id,
      dto,
    );
  }
}
