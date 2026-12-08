import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SetCartItemDto } from './cart.dto';

const CART_ITEMS = { items: { include: { variant: { include: { product: true } } }, orderBy: { id: 'asc' as const } } };

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  private async cartId(userId: string) {
    const c = await this.prisma.cart.upsert({ where: { userId }, update: {}, create: { userId }, select: { id: true } });
    return c.id;
  }

  async get(userId: string) {
    const cart = await this.prisma.cart.upsert({ where: { userId }, update: {}, create: { userId }, include: CART_ITEMS });
    const items = cart.items.map((i) => ({
      variantId: i.variantId,
      quantity: i.quantity,
      size: i.variant.size,
      color: i.variant.color,
      stock: i.variant.stock,
      product: { id: i.variant.product.id, slug: i.variant.product.slug, name: i.variant.product.name, price: i.variant.product.price, image: i.variant.product.images[0] ?? null },
      lineTotal: i.variant.product.price * i.quantity,
    }));
    return { items, subtotal: items.reduce((s, i) => s + i.lineTotal, 0) };
  }

  async setItem(userId: string, dto: SetCartItemDto) {
    const cartId = await this.cartId(userId);
    if (dto.quantity === 0) {
      await this.prisma.cartItem.deleteMany({ where: { cartId, variantId: dto.variantId } });
      return this.get(userId);
    }
    const v = await this.prisma.variant.findUnique({ where: { id: dto.variantId }, select: { stock: true, product: { select: { active: true } } } });
    if (!v || !v.product.active) throw new BadRequestException('Item not available');
    if (dto.quantity > v.stock) throw new BadRequestException(`Only ${v.stock} left in stock`);
    await this.prisma.cartItem.upsert({
      where: { cartId_variantId: { cartId, variantId: dto.variantId } },
      update: { quantity: dto.quantity },
      create: { cartId, variantId: dto.variantId, quantity: dto.quantity },
    });
    return this.get(userId);
  }

  remove(userId: string, variantId: string) {
    return this.setItem(userId, { variantId, quantity: 0 });
  }

  async clear(userId: string) {
    await this.prisma.cartItem.deleteMany({ where: { cart: { userId } } });
  }
}
