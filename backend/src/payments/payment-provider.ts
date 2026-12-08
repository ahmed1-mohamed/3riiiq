import { Injectable } from '@nestjs/common';
import { PaymentMethod, PaymentStatus } from '@prisma/client';

export interface PaymentRequest {
  orderId: string;
  orderNumber: number;
  amount: number;
  customer: { name: string; phone: string };
}

export interface PaymentInit {
  status: PaymentStatus;
  redirectUrl?: string;
}

export interface PaymentProvider {
  readonly method: PaymentMethod;
  init(req: PaymentRequest): Promise<PaymentInit>;
}

@Injectable()
export class CodProvider implements PaymentProvider {
  readonly method = PaymentMethod.COD;
  async init(): Promise<PaymentInit> {
    return { status: PaymentStatus.UNPAID };
  }
}
