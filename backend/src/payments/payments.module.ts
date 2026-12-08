import { Module } from '@nestjs/common';
import { CodProvider } from './payment-provider';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({ controllers: [PaymentsController], providers: [PaymentsService, CodProvider], exports: [PaymentsService] })
export class PaymentsModule {}
