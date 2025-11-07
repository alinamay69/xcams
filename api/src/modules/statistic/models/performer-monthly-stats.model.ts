import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class PerformerMonthlyStatsModel extends Document {
  _id: ObjectId;

  performerId: ObjectId;

  year: number;

  monthly: number;

  type: string;

  totalEarning: number;

  totalVideos: number;

  totalPhotos: number;

  totalProducts: number;

  totalAllLikes: number;

  totalTips: number;

  totalStreamingTime: number;

  createdAt?: Date;

  updatedAt: Date;
}
