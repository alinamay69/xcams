import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { UserSchema } from '../schemas/user.schema';
import { ShippingInfoSchema } from '../schemas/shipping-info.schema';
import { UserRankSchema } from '../schemas/user-rank.schema';
import { SubAdminPrivilegeSchema } from '../schemas/sub-admin-privileges.schema';

export const USER_MODEL_PROVIDER = 'USER_MODEL';
export const SHIPPING_INFO_PROVIDER = 'SHIPPING_INFO_PROVIDER';
export const USER_RANK_PROVIDER = 'USER_RANK_PROVIDER';
export const SUB_ADMIN_PRIVILEGE_PROVIDER = 'SUB_ADMIN';

export const userProviders = [
  {
    provide: USER_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('User', UserSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: SHIPPING_INFO_PROVIDER,
    useFactory: (connection: Connection) => connection.model('ShippingInfoUser', ShippingInfoSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: USER_RANK_PROVIDER,
    useFactory: (connection: Connection) => connection.model('UserRank', UserRankSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: SUB_ADMIN_PRIVILEGE_PROVIDER,
    useFactory: (connection: Connection) => connection.model('SubAdminPrivilege', SubAdminPrivilegeSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
