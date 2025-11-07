import { pick } from 'lodash';
import {ObjectId} from 'mongodb';

export interface Goal {
  id: number;
  name: string;
  token: number;
  ordering: number;
}

export class StreamGoalDto {
  _id: ObjectId;

  streamId: ObjectId;

  performerId: ObjectId;

  description:   string;

  goals: Goal[];

  createdAt: Date;

  updatedAt: Date;

  constructor(options: any) {
    Object.assign(this, pick(options, ['_id', 'streamId', 'performerId', 'description', 'goals', 'createdAt', 'updatedAt']))
  }

  toResponse() {
    return {
      _id: this._id,
      streamId: this.streamId,
      performerId: this.performerId,
      description: this.description,
      goals: this.goals,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    }
  }
}