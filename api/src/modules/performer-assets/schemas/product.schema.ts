import { Schema } from 'mongoose';
import { ObjectId } from 'mongodb';

export const ProductSchema = new Schema({
  performerId: {
    type: ObjectId,
    index: true
  },
  // original file
  digitalFileId: ObjectId,
  imageId: ObjectId,
  name: {
    type: String
    // TODO - text index?
  },
  description: String,
  publish: Boolean,
  type: {
    type: String,
    default: 'physical'
  },
  status: {
    type: String,
    default: 'active'
  },
  token: {
    type: Number,
    default: 0
  },
  stock: {
    type: Number,
    default: 0
  },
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
  createdBy: ObjectId,
  isLiked: Boolean,
  updatedBy: ObjectId,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  isAuction: { type: Boolean, default: false },
  minBidIncrement: { type: Number, default: 1 },
  auctionStatus: { type: String }, // created | failed | ended
  auctionEnd: { type: Date }
});
