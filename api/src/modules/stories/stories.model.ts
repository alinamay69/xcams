import { ObjectId } from 'mongodb';
import { Document } from 'mongoose';

export class StoriesModel extends Document {
  fileId: ObjectId;

  performerId: ObjectId;

  title: string;

  description: string;

  type: string;

  expiredAt: Date;

  createdAt: Date;

  updatedAt: Date;

  stats: {
    views: number;
  }
}
