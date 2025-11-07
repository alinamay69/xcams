import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { StreamGoalSchema, StreamPeekInSchema, StreamSchema } from '../schemas';

export const STREAM_MODEL_PROVIDER = 'STREAM_MODEL_PROVIDER';
export const STREAM_GOAL_MODEL_PROVIDER = 'STREAM_GOAL_MODEL_PROVIDER';
export const STREAM_PEAK_IN_MODEL_PROVIDER = 'STREAM_PEAK_IN_MODEL_PROVIDER';


export const assetsProviders = [
  {
    provide: STREAM_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Stream', StreamSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: STREAM_GOAL_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('StreamGoals', StreamGoalSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: STREAM_PEAK_IN_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('StreamPeekIn', StreamPeekInSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
