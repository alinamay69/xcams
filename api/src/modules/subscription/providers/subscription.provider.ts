import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { SubscriptionSchema } from '../schemas/subscription.schema';
import { SnapchatSubscriptionSchema } from '../schemas/snapchat-subscription.schema';

export const SUBSCRIPTION_MODEL_PROVIDER = 'SUBSCRIPTION_MODEL_PROVIDER';
export const SNAPCHAT_SUBSCRIPTION_MODEL_PROVIDER = 'SNAPCHAT_SUBSCRIPTION_MODEL_PROVIDER';

export const subscriptionProviders = [
  {
    provide: SUBSCRIPTION_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('UserSubscription', SubscriptionSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: SNAPCHAT_SUBSCRIPTION_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('SnapchatSubscription', SnapchatSubscriptionSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
