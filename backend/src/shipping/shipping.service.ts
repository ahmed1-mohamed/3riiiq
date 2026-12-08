import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ShippingRate } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertRateDto } from './shipping.dto';

@Injectable()
export class ShippingService {
  private cache?: Promise<ShippingRate[]>;

  constructor(private prisma: PrismaService) {}

  list(): Promise<ShippingRate[]> {
    if (!this.cache) {
      this.cache = this.prisma.shippingRate.findMany({ orderBy: { governorate: 'asc' } });
      this.cache.catch(() => { this.cache = undefined; });
    }
    return this.cache;
  }

  async priceFor(governorate: string): Promise<number> {
    const r = (await this.list()).find((x) => x.governorate === governorate);
    if (!r) throw new BadRequestException(`We do not ship to "${governorate}" yet`);
    return r.price;
  }

  async upsert(dto: UpsertRateDto) {
    const rate = await this.prisma.shippingRate.upsert({ where: { governorate: dto.governorate }, update: { price: dto.price }, create: dto });
    this.cache = undefined;
    return rate;
  }

  async remove(governorate: string) {
    const r = await this.prisma.shippingRate.findUnique({ where: { governorate } });
    if (!r) throw new NotFoundException();
    await this.prisma.shippingRate.delete({ where: { governorate } });
    this.cache = undefined;
    return { deleted: true };
  }
}
