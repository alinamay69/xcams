import { MONGO_DB_PROVIDER } from 'src/kernel';
import { Connection } from 'mongoose';
import { crowdfundingSchema } from "../schemas";

export const CROWDFUNDING_MODEL_PROVIDER = 'CROWDFUNDING_MODEL_PROVIDER';

export const crowdfundingProvider = [
  {
    provide: CROWDFUNDING_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Crowdfunding', crowdfundingSchema),
    inject: [MONGO_DB_PROVIDER]
  }
]