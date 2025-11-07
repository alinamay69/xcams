import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class ReportContentModel extends Document {
  target: string;

  targetId: ObjectId;

  source: string;

  sourceId: ObjectId;

  performerId: ObjectId;

  title: string;

  description: string;

  status: string;

  createdAt: Date;

  updatedAt: Date;

  fileId: string;

  file: any;

  user: string;

  performer: string;
}
