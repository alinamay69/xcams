import { ObjectId } from 'mongodb';
import { pick } from 'lodash';

export class ReportCategoryDto {
  _id?: ObjectId;

  title: string;

  slug: string;

  description: string;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<ReportCategoryDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'title',
        'description',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
