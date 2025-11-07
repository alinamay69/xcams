import { Document, ObjectId } from "mongoose";

export class UserVideoCustomRequestModel extends Document {
  userId: ObjectId;

  performerId: ObjectId;

  customVideoId: ObjectId;

  fileId: ObjectId;

  userNote: string;

  performerNote: string;

  status: string;

  createdAt: Date;

  updatedAt: Date;
}
