import * as mongoose from 'mongoose';
import { STATUES } from 'src/modules/payout-request/constants';

export const earningSchema = new mongoose.Schema({
  transactionTokenId: {
    type: mongoose.Schema.Types.ObjectId
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  performerId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  sourceId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  type: {
    type: String, // subscription, video ...
    index: true
  },
  source: {
    type: String
  },
  target: {
    type: String,
    index: true
  },
  originalPrice: {
    type: Number,
    default: 0
  },
  grossPrice: {
    type: Number,
    default: 0
  },
  netPrice: {
    type: Number,
    default: 0
  },
  commission: {
    type: Number,
    default: 20
  },
  isPaid: {
    type: Boolean,
    default: false,
    index: true
  },
  transactionStatus: {
    type: String,
    index: true
  },
  // custom field for studio report
  payoutStatus: {
    type: String,
    default: STATUES.PENDING
  },
  // use in case studio to model
  studioToModel: {
    grossPrice: Number,
    commission: Number,
    netPrice: Number,
    payoutStatus: String,
    refItemId: {
      type: mongoose.SchemaTypes.ObjectId,
      index: true
    }
  },
  paidAt: {
    type: Date
  },
  conversionRate: {
    type: Number,
    default: 1
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});
