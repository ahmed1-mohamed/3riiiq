import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../common/roles';
import { CreateOrderDto, OrderQuery } from './orders.dto';
import { OrdersService } from './orders.service';

@ApiTags('orders') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('orders')
export class OrdersController {
  constructor(private orders: OrdersService) {}

  @Post() create(@CurrentUser() u: AuthUser, @Body() dto: CreateOrderDto) { return this.orders.create(u.id, dto); }
  @Get() mine(@CurrentUser() u: AuthUser, @Query() q: OrderQuery) { return this.orders.listMine(u.id, q); }
  @Get(':id') one(@CurrentUser() u: AuthUser, @Param('id') id: string) { return this.orders.getMine(u.id, id); }
  @Post(':id/cancel') cancel(@CurrentUser() u: AuthUser, @Param('id') id: string) { return this.orders.cancelMine(u.id, id); }
}
