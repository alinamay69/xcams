import { pick } from "lodash";
import { ObjectId } from "mongoose";

export class CustomVideoDto {
  _id: ObjectId;

  performerId: ObjectId;

  title: string;

  description: string;

  price: number;

  createdAt: Date;

  updatedAt: Date;


  constructor(data: Partial<CustomVideoDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'performerId',
        'title',
        'price',
        'description',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}