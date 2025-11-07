import * as mongoose from 'mongoose';

export const BidVideoSchema = new mongoose.Schema({
  objectId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  objectType: {
    type: String,
    default: 'video'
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
    default: 'created' // created | failed | successful
  },
  paymentStatus: {
    type: String,
    default: 'stored' // stored | refunded | charged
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
