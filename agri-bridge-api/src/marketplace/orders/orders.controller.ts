
import {
  Body,
  Controller,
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

@ApiTags('Orders')
@ApiBearerAuth('JWT-auth')
@Controller('marketplace/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.BUYER)
  @ApiOperation({
    summary: 'Place an order',
    description: 'Allows an authenticated BUYER to place an order for a product.',
  })
  @ApiResponse({ status: 201, description: 'Order created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid order data.' })
  @ApiResponse({ status: 401, description: 'Authentication required or token invalid.' })
  @ApiResponse({ status: 403, description: 'Only buyers can place orders.' })
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateOrderDto,
  ) {
    return this.ordersService.create(req.user.id, dto);
  }

  @Get('purchases')
  @Roles(UserRole.BUYER)
  @ApiOperation({
    summary: 'Get my purchases',
    description: 'Returns orders placed by the authenticated buyer.',
  })
  @ApiResponse({ status: 200, description: 'Buyer purchases returned successfully.' })
  @ApiResponse({ status: 401, description: 'Authentication required or token invalid.' })
  @ApiResponse({ status: 403, description: 'Only buyers can access purchases.' })
  findMyPurchases(@Req() req: AuthenticatedRequest) {
    return this.ordersService.findMyPurchases(req.user.id);
  }

  @Get('sales')
  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @ApiOperation({
    summary: 'Get my sales',
    description: 'Returns orders associated with products sold by the authenticated farmer or cooperative.',
  })
  @ApiResponse({ status: 200, description: 'Seller sales returned successfully.' })
  @ApiResponse({ status: 401, description: 'Authentication required or token invalid.' })
  @ApiResponse({ status: 403, description: 'Only farmers and cooperatives can access sales.' })
  findMySales(@Req() req: AuthenticatedRequest) {
    return this.ordersService.findMySales(req.user.id);
  }

  @Get(':id')
  @Roles(UserRole.BUYER)
  @ApiOperation({
    summary: 'Get an order by ID',
    description: 'Allows a buyer to retrieve an order using its identifier.',
  })
  @ApiParam({
    name: 'id',
    description: 'Order identifier.',
    example: 'order-123',
  })
  @ApiResponse({ status: 200, description: 'Order returned successfully.' })
  @ApiResponse({ status: 401, description: 'Authentication required or token invalid.' })
  @ApiResponse({ status: 403, description: 'Only the authorized buyer can access this endpoint.' })
  @ApiResponse({ status: 404, description: 'Order not found.' })
  findById(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.ordersService.findByIdForBuyer(req.user.id, id);
  }

  @Patch(':id/status')
  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @ApiOperation({
    summary: 'Update order status',
    description: 'Allows the farmer or cooperative selling the product to update the order status.',
  })
  @ApiParam({
    name: 'id',
    description: 'Order identifier.',
    example: 'order-123',
  })
  @ApiResponse({ status: 200, description: 'Order status updated successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid order status.' })
  @ApiResponse({ status: 401, description: 'Authentication required or token invalid.' })
  @ApiResponse({ status: 403, description: 'User is not authorized to update this order.' })
  @ApiResponse({ status: 404, description: 'Order not found.' })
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
