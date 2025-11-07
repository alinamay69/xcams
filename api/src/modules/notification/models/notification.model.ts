import { Document, ObjectId } from "mongoose";

export class NotificationModel extends Document {
  userId: ObjectId;

  performerId: ObjectId;

  createdAt: Date;

  updatedAt: Date;

  read:boolean;
}