import { Controller, Get, Header } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ShippingService } from './shipping.service';

@ApiTags('shipping')
@Controller('shipping')
export class ShippingController {
  constructor(private shipping: ShippingService) {}

  @Get('rates') @Header('Cache-Control', 'public, max-age=60')
  rates() { return this.shipping.list(); }
}
