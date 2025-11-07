import { MONGO_DB_PROVIDER } from './../../../kernel/infras/mongodb/mongodb.provider';
import { Connection } from "mongoose"
import { GiftSchema } from "../schemas/gift.schema"

export const GIFT_MODEL_PROVIDER = 'GIFT_MODEL'

export const giftProvider = [
  {
    provide: GIFT_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Gift', GiftSchema),
    inject: [MONGO_DB_PROVIDER]
  }
]