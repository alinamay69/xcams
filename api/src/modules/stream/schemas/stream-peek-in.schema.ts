import { Schema } from 'mongoose';
import { ObjectId } from 'mongodb';

export const StreamPeekInSchema = new Schema({
  streamId: {
    type: ObjectId
  },
  userId: {
    type: ObjectId
  },
  performerId: {
    type: ObjectId
  },
  streamType: {
    type: String,
    default: 'private'
  },
  token: {
    type: Number,
    default: 0
  },
  timeLimit: {
    type: Number,
    default: 60
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'stream_peek_ins'
});
