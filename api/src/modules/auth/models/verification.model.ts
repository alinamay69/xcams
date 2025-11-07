import { ObjectId } from 'mongodb';
import { Document } from 'mongoose';

export class VerificationModel extends Document {
  sourceType: string;

  sourceId: ObjectId;

  type: string;

  value: string;

  token: string;

  verified: boolean;

  createdAt: Date;

  updatedAt: Date;
}
