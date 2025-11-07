import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { NotificationSchema } from '../schemas/notification.schema';
import { PushNotificationTokenSchema } from '../schemas/push-notification-token.schema';

export const NOTIFICATION_PROVIDER = 'USER_NOTIFICATION';
export const PUSH_NOTIFICATION_TOKEN_PROVIDER = 'PUSH_NOTIFICATION_TOKEN_PROVIDER';


export const notificationProviders = [
  {
    provide: NOTIFICATION_PROVIDER,
    useFactory: (connection: Connection) => connection.model('UserNotification', NotificationSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: PUSH_NOTIFICATION_TOKEN_PROVIDER,
    useFactory: (connection: Connection) => connection.model('pushNotificationToken', PushNotificationTokenSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
