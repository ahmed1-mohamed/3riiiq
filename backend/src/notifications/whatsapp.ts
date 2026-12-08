import { OrderStatus } from '@prisma/client';

export type OrderEvent = 'RECEIVED' | OrderStatus;

export function toWhatsappNumber(phone: string): string | null {
  const d = phone.replace(/\D/g, '');
  if (/^01[0125][0-9]{8}$/.test(d)) return `20${d.slice(1)}`;
  if (/^201[0125][0-9]{8}$/.test(d)) return d;
  return null;
}

export interface OrderMessage { template: string; params: string[]; body: string }

export function messageFor(event: OrderEvent, name: string, number: number): OrderMessage | null {
  const params = [name, String(number)];
  switch (event) {
    case 'RECEIVED':
      return { template: 'order_received', params, body: `أهلاً ${name}، استلمنا طلبك رقم ${number} من 3Riq. هنكلمك لتأكيده. الدفع عند الاستلام.` };
    case 'CONFIRMED':
      return { template: 'order_confirmed', params, body: `أهلاً ${name}، طلبك رقم ${number} اتأكد وبنجهزه دلوقتي.` };
    case 'SHIPPED':
      return { template: 'order_shipped', params, body: `أهلاً ${name}، طلبك رقم ${number} خرج للشحن. المندوب هيتواصل معاك قبل التسليم.` };
    case 'DELIVERED':
      return { template: 'order_delivered', params, body: `أهلاً ${name}، طلبك رقم ${number} اتسلّم. شكراً إنك اخترت 3Riq.` };
    case 'CANCELLED':
      return { template: 'order_cancelled', params, body: `أهلاً ${name}، طلبك رقم ${number} اتلغى. لو ده غلط كلمنا.` };
    default:
      return null;
  }
}

export function cloudPayload(to: string, msg: OrderMessage, lang: string) {
  return {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: {
      name: msg.template,
      language: { code: lang },
      components: [{ type: 'body', parameters: msg.params.map((text) => ({ type: 'text', text })) }],
    },
  };
}
