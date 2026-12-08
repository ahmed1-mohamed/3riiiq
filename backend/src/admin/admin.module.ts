import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module';
import { ProductsModule } from '../products/products.module';
import { ShippingModule } from '../shipping/shipping.module';
import { UploadsService } from '../uploads/uploads.service';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({ imports: [ProductsModule, OrdersModule, ShippingModule], controllers: [AdminController], providers: [AdminService, UploadsService] })
export class AdminModule {}
