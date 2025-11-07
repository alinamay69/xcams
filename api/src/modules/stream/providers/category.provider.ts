import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import {
  CategorySchema
} from '../schemas';

export const STREAM_CATEGORY_DB_PROVIDER = 'STREAM_CATEGORY_DB_PROVIDER';

export const streamCategoryProviders = [
  {
    provide: STREAM_CATEGORY_DB_PROVIDER,
    useFactory: (connection: Connection) => connection.model('StreamCategory', CategorySchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
