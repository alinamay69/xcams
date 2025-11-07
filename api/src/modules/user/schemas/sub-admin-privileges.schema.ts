import * as mongoose from 'mongoose';
import { ObjectId } from 'mongodb';

export const subAdminPrivilegeSchema = new mongoose.Schema({
  userId: {
    type: ObjectId,
    index: true
  },
  privilege: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export const SubAdminPrivilegeSchema = subAdminPrivilegeSchema;