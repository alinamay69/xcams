import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { BidGallerySchema } from '../schemas/bidding-gallery.schema';

export const BID_MODEL_PROVIDER_GALLERY = 'BID_MODEL_PROVIDER_GALLERY';

export const biddingGalleryProviders = [
  {
    provide: BID_MODEL_PROVIDER_GALLERY,
    useFactory: (connection: Connection) => connection.model('BiddingGallery', BidGallerySchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
