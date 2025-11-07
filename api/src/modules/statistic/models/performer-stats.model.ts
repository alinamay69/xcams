import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class PerformerStatsModel extends Document {
  performerId: ObjectId;

  totalNumberOfItemsSold: number;

  totalProductsSold: number;

  totalPPVVideoSold: number;

  totalPPVGallerySold: number;

  year: number;

  month: number;

  updatedAt: Date;
}
