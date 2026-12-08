import { Controller, Get, Header } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private payments: PaymentsService) {}

  @Get('methods') @Header('Cache-Control', 'public, max-age=300')
  methods() { return { methods: this.payments.available() }; }
}
