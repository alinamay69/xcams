import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { BidVideoSchema } from '../schemas';

export const BID_MODEL_PROVIDER_VIDEO = 'BID_MODEL_PROVIDER_VIDEO';

export const biddingVideoProviders = [
  {
    provide: BID_MODEL_PROVIDER_VIDEO,
    useFactory: (connection: Connection) => connection.model('BiddingVideo', BidVideoSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
