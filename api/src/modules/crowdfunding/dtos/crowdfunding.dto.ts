import { ObjectId } from "mongodb";
import { pick } from 'lodash';

export class CrowdfundingDto {
  _id?: ObjectId;
  title?: string;
  descriptions?: string;
  token?: number;
  remainingToken?: number;
  performerId?: ObjectId;
  contributes?: [{
    type: ObjectId;
  }]
  createdAt?: Date;
  updatedAt?: Date;
  constructor(data?: Partial<CrowdfundingDto>) {
    Object.assign(this, pick(data, [
      '_id',
      'title',
      'descriptions',
      'token',
      'remainingToken',
      'performerId',
      'contributes',
      'createdAt',
      'updatedAt',
    ]))
  }
}