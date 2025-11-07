import * as mongoose from 'mongoose';

export const BidProductSchema = new mongoose.Schema({
  objectId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  objectType: {
    type: String,
    default: 'product'
  },
  price: {
    type: Number,
    default: 0
  },
  performerId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  status: {
    type: String,
    enum: ['created', 'failed', 'successful'],
    default: 'created'
  },
  paymentStatus: {
    type: String,
    enum: ['stored', 'refunded', 'charged'],
    default: 'stored'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  isUserBided:{
    type:Boolean,
    default:false
  }
});
