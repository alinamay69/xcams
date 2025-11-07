import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class GiftModel extends Document {
  _id?: ObjectId;
  performerId?: ObjectId;
  giftImageUrl?: string;
  giftImageId?: string;
  name?: string;
  price?: string;
  createAt?: Date;
  updatedAt?: Date
}