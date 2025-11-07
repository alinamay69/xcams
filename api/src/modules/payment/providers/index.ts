import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { OrderSchema, OrderDetailsSchema, PaymentTransactionSchema } from '../schemas';
import { SubscriptionPlanSchema } from '../schemas/subscription-plan.schema';

export const PAYMENT_TRANSACTION_MODEL_PROVIDER = 'PAYMENT_TRANSACTION_MODEL_PROVIDER';
export const ORDER_MODEL_PROVIDER = 'ORDER_MODEL_PROVIDER';
export const ORDER_DETAIL_MODEL_PROVIDER = 'ORDER_DETAIL_MODEL_PROVIDER';
export const SUBSCRIPTION_PLAN_MODEL_PROVIDER = 'SUBSCRIPTION_PLAN_MODEL_PROVIDER';



export const paymentProviders = [
  {
    provide: PAYMENT_TRANSACTION_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('PaymentTransaction', PaymentTransactionSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: ORDER_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Order', OrderSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: ORDER_DETAIL_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('OrderDetails', OrderDetailsSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: SUBSCRIPTION_PLAN_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('SubscriptionPlans', SubscriptionPlanSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
