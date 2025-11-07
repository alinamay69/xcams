import { pick } from "lodash";
import { ObjectId } from "mongoose";

export class UserCustomVideoRequestDto {
  _id: ObjectId;

  performerId: ObjectId;

  userId: ObjectId;

  userInfo: any;

  fileId: ObjectId;

  customVideoId: ObjectId;

  userNote: string;

  performerNote: string;

  customVideoInfo: any;

  status: string;

  createdAt: Date;

  updatedAt: Date;


  constructor(data: Partial<UserCustomVideoRequestDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'performerId',
        'userId',
        'userInfo',
        'fileId',
        'customVideoId',
        'userNote',
        'performerNote',
        'status',
        'customVideoInfo',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}