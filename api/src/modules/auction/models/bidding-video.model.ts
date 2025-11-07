import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class BiddingVideoModel extends Document {
  objectId: ObjectId;

  objectType: string;

  price: number;

  performerId: ObjectId;

  createdBy: ObjectId;

  status: string;

  paymentStatus: string;

  createdAt: Date;

  updatedAt: Date;

  isUserBided:boolean;
}
