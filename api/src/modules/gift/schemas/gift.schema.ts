import { Schema } from 'mongoose';
import { ObjectId } from 'mongodb';

export const GiftSchema = new Schema({
  performerId: ObjectId,
  giftImageUrl: { type: String },
  giftImageId: { type: String },
  name: { type: String },
  price: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})