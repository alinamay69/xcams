import * as mongoose from 'mongoose';

const snapchatSubscriptionSchema = new mongoose.Schema({
  subscriptionType: {
    type: String,
    default: 'monthly',
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  performerId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  subscriptionId: {
    type: String,
    index: true
  },
  transactionId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  paymentGateway: {
    type: String,
    index: true
  },
  startRecurringDate: {
    type: Date,
    default: Date.now
  },
  nextRecurringDate: {
    type: Date
  },
  status: {
    type: String,
    default: 'active',
    index: true
  },
  meta: {
    type: mongoose.Schema.Types.Mixed
  },
  expiredAt: {
    type: Date,
    default: Date.now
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

export const SnapchatSubscriptionSchema = snapchatSubscriptionSchema;
