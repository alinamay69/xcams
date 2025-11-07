import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { AuthSchema, VerificationSchema, ForgotSchema , NextAuthAccountSchema } from '../schemas';
import { twoFactorAuthenticationSchema } from '../schemas/two-factor-authentication.schema';

export const AUTH_MODEL_PROVIDER = 'AUTH_MODEL';

export const VERIFICATION_MODEL_PROVIDER = 'VERIFICATION_MODEL_PROVIDER';
export const FORGOT_MODEL_PROVIDER = 'FORGOT_MODEL_PROVIDER';
export const TWO_FACTOR_AUTHENTICATION_MODEL_PROVIDER = 'TWO_FACTOR_AUTHENTICATION_MODEL_PROVIDER';

export const NEXT_AUTH_ACCOUNT_MODEL_PROVIDER = 'NEXT_AUTH_ACCOUNT_MODEL_PROVIDER';

export const authProviders = [
  {
    provide: AUTH_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Auth', AuthSchema),
    inject: [MONGO_DB_PROVIDER]
  },

  {
    provide: VERIFICATION_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Verification', VerificationSchema),
    inject: [MONGO_DB_PROVIDER]
  },

  {
    provide: FORGOT_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Forgot', ForgotSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: TWO_FACTOR_AUTHENTICATION_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('TwoFactorAuthentication', twoFactorAuthenticationSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: NEXT_AUTH_ACCOUNT_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('NextAuthAccount', NextAuthAccountSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
