import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { ChannelSchema } from '../schemas/channel-schema';

export const CHANNEL_MODEL_PROVIDER = 'CHANNEL_MODEL_PROVIDER';
export const BOT_MODEL_PROVIDER = 'BOT_MODEL_PROVIDER';


export const telegramProviders = [
  {
    provide: CHANNEL_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('telegramChannel', ChannelSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
