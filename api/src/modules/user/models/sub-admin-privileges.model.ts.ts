import { ObjectId } from 'mongodb';
import { Document } from 'mongoose';

export class SubAdminPrivilege extends Document {
  userId: ObjectId;
  
  privilege: string;
}