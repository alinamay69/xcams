import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { BidProductSchema } from '../schemas';

export const BID_MODEL_PROVIDER_PRODUCT = 'BID_MODEL_PROVIDER_PRODUCT';

export const biddingProductProviders = [
  {
    provide: BID_MODEL_PROVIDER_PRODUCT,
    useFactory: (connection: Connection) => connection.model('BiddingProduct', BidProductSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
