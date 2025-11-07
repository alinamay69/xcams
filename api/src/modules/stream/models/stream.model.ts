import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class StreamModel extends Document {
  performerId?: ObjectId;

  userIds?: ObjectId[];

  streamIds?: string[];

  type?: string;

  sessionId?: string;

  categoryIds?: string[] | ObjectId[];

  isStreaming?: boolean;

  totalViewer?: number;

  streamingTime?: number;

  startStreamTime?: Date;

  lastStreamingTime?: Date;

  createdAt?: Date;

  updatedAt?: Date;
}
