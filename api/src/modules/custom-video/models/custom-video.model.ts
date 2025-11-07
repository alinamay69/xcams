import { Document, ObjectId } from "mongoose";

export class CustomVideoModel extends Document {
  performerId: ObjectId;

  title: string;

  description: string;

  price: number;

  createdAt: Date;

  updatedAt: Date;

  read:boolean
}