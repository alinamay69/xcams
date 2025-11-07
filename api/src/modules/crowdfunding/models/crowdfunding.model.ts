import { Document } from "mongoose";
import { ObjectId } from 'mongodb';

export class CrouwdfundingModel extends Document {
  _id: ObjectId;
  title?: string;
  descriptions?: string;
  token?: number;
  remainingToken?: number;
  performerId?: ObjectId;
  contributes?: [{
    type: ObjectId;
  }]
  createdAt?: Date;
  updatedAt?: Date;
}