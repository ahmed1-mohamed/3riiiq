import { Body, Controller, Delete, Get, Param, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../common/roles';
import { SetCartItemDto } from './cart.dto';
import { CartService } from './cart.service';

@ApiTags('cart') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('cart')
export class CartController {
  constructor(private cart: CartService) {}

  @Get() get(@CurrentUser() u: AuthUser) { return this.cart.get(u.id); }
  @Put('items') set(@CurrentUser() u: AuthUser, @Body() dto: SetCartItemDto) { return this.cart.setItem(u.id, dto); }
  @Delete('items/:variantId') remove(@CurrentUser() u: AuthUser, @Param('variantId') v: string) { return this.cart.remove(u.id, v); }
}
