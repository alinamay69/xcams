import * as mongoose from 'mongoose';
import { Schema } from 'mongoose';

export const NotificationSchema = new mongoose.Schema({
  userId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  performerId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  read:{
    type:Boolean
  }
});
