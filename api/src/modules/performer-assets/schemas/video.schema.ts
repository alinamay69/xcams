import { Schema } from 'mongoose';
import { ObjectId } from 'mongodb';

export const VideoSchema = new Schema({
  performerId: {
    type: ObjectId,
    index: true
  },
  fileId: ObjectId,
  trailerId: ObjectId,
  type: {
    type: String,
    index: true
  },
  title: {
    type: String
    // TODO - text index?
  },
  description: String,
  status: {
    type: String,
    default: 'active'
  },
  token: {
    type: Number,
    default: 0
  },
  productId: {
    type: String,
    default: ''
  },
  processing: Boolean,
  thumbnailId: ObjectId,
  isLiked: Boolean,
  isSaleVideo: {
    type: Boolean,
    default: false
  },
  isAddProductLink: {
    type: Boolean,
    default: false
  },
  createdBy: ObjectId,
  updatedBy: ObjectId,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  stats: {
    likes: {
      type: Number,
      default: 0
    },
    comments: {
      type: Number,
      default: 0
    }
  },
  isAuction:{
    type: Boolean,
    default: false
  },
  auctionEnd:{
    type:Date
  },
  auctionStatus: {
    type: String
    // created | failed | ended
  },
  minBidIncrement: { type: Number, default: 1 }
});
