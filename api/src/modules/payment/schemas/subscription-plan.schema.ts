import { Schema } from 'mongoose';

export const SubscriptionPlanSchema = new Schema({
  // model, etc...
  source: {
    type: String,
    index: true
  },
  sourceId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  description: {
    type: String
  },
  amount: {
    type: Number,
    default: 0
  },
  paymentGateway: {
    type: String,
    default: 'paypal'
  },
  productType: String,
  // productType: {
  //   type: String,
  //   enum: ['free_subscription', 'monthly_subscription', 'yearly_subscription']
  // },
  planId: {
    type: String
  },
  // ex: Paypal catalog product, stripe product,,,
  productId: {
    type: String
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
