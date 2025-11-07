import { ObjectId } from 'mongodb';
import { pick } from 'lodash';

export class ProductDto {
  _id?: ObjectId;

  performerId?: ObjectId;

  digitalFileId?: ObjectId;

  imageId?: ObjectId;

  image?: string;

  digitalFile: string;

  type?: string;

  name?: string;

  description?: string;

  publish?: boolean;

  isBought?: boolean;

  status?: string;

  token?: number;

  stock?: number;

  performer?: any;

  stats?: any;

  isLiked?: boolean;

  createdBy?: ObjectId;

  updatedBy?: ObjectId;

  createdAt?: Date;

  updatedAt?: Date;

  auctionEnd?: Date;

  isAuction?: boolean;

  minBidIncrement?: number;

  auctionStatus?: string;

  constructor(init?: Partial<ProductDto>) {
    Object.assign(
      this,
      pick(init, [
        '_id',
        'performerId',
        'digitalFileId',
        'imageId',
        'image',
        'digitalFile',
        'type',
        'name',
        'stats',
        'description',
        'publish',
        'isBought',
        'status',
        'token',
        'stock',
        'isLiked',
        'performer',
        'createdBy',
        'updatedBy',
        'createdAt',
        'updatedAt',
        'isBought',
        'auctionEnd',
        'isAuction',
        'minBidIncrement'
      ])
    );
  }

  toPublic() {
    return pick(this, [
      '_id',
      'performerId',
      'image',
      'type',
      'name',
      'description',
      'status',
      'token',
      'stock',
      'isLiked',
      'stats',
      'publish',
      'isBought',
      'performer',
      'createdBy',
      'updatedBy',
      'createdAt',
      'updatedAt',
      'isBought',
      'auctionEnd',
      'isAuction',
      'minBidIncrement'
    ]);
  }
}
