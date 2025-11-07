import { ObjectId } from 'mongodb';
import { Schema } from 'mongoose';
import { StoriesType } from './constants';

export const schema = new Schema({
  fileId: ObjectId,
  performerId: {
    type: ObjectId,
    index: true
  },
  title: String,
  description: String,
  type: {
    type: String,
    default: StoriesType.VIDEO
  },
  expiredAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  stats: {
    views: {
      type: Number,
      default: 0
    }
  }
});
