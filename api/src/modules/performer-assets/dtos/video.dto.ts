import { ObjectId } from 'mongodb';
import { pick } from 'lodash';
import { VideoModel } from '../models';

export class VideoDto {
  _id?: ObjectId;

  performerId?: ObjectId;

  fileId?: ObjectId;

  type?: string;

  title?: string;

  description?: string;

  status?: string;

  processing?: boolean;

  thumbnailId?: ObjectId;

  token?: number;

  productId?: string;

  isBought?: boolean;

  thumbnail?: string;

  video?: any;

  trailer?: any;

  trailerId?: ObjectId;

  isSaleVideo?: boolean;

  isLiked?: boolean;

  isAddProductLink?: boolean;

  performer?: any;

  createdBy?: ObjectId;

  updatedBy?: ObjectId;

  createdAt?: Date;

  updatedAt?: Date;

  stats: {
    likes: number;
    comments: number;
  };

  isAuction?:boolean;

  auctionEnd?:Date;

  minBidIncrement?:Number;

  auctionStatus?: string;


  constructor(init?: Partial<VideoDto>) {
    Object.assign(this, pick(init, [
      '_id',
      'performerId',
      'fileId',
      'type',
      'title',
      'description',
      'status',
      'stats',
      'processing',
      'thumbnailId',
      'token',
      'productId',
      'video',
      'thumbnail',
      'isSaleVideo',
      'isAddProductLink',
      'trailer',
      'trailerId',
      'performer',
      'createdBy',
      'updatedBy',
      'createdAt',
      'updatedAt',
      'isBought',
      'isLiked',
      "isAuction",
      "auctionEnd",
      'auctionStatus',
      'minBidIncrement'
    ]));
  }

  static fromModel(file: VideoModel) {
    return new VideoDto(file);
  }
}

export class IVideoResponse {
  _id?: ObjectId;

  performerId?: ObjectId;

  fileId?: ObjectId;

  type?: string;

  title?: string;

  description?: string;

  status?: string;

  tags?: string[];

  processing?: boolean;

  thumbnailId?: ObjectId;

  isSaleVideo?: boolean;

  isAddProductLink?: boolean;

  price?: number;

  thumbnail?: string;

  video?: any;

  token?: number;

  productId?: string;

  performer?: any;

  stats?: {
    likes: number;
    comments: number;
  };

  userReaction?: {
    liked?: boolean;
    favourited?: boolean;
    watchedLater?: boolean;
  };

  isBought?: boolean;

  isSubscribed?: boolean;

  isLiked?: boolean;

  createdBy?: ObjectId;

  updatedBy?: ObjectId;

  createdAt?: Date;

  updatedAt?: Date;

  auctionEnd?: Date;

  isAuction?: boolean;

  auctionStatus?: string;

  minBidIncrement?: number;

  constructor(init?: Partial<IVideoResponse>) {
    Object.assign(this, pick(init, [
      '_id',
      'performerId',
      'fileId',
      'type',
      'title',
      'token',
      'productId',
      'description',
      'status',
      'processing',
      'thumbnailId',
      'isSchedule',
      'isSaleVideo',
      'isLiked',
      'isAddProductLink',
      'price',
      'video',
      'thumbnail',
      'performer',
      'tags',
      'stats',
      'userReaction',
      'isBought',
      'isSubscribed',
      'createdBy',
      'updatedBy',
      'scheduledAt',
      'createdAt',
      'updatedAt',
      'auctionEnd',
      'isAuction',
      'auctionStatus',
      'minBidIncrement'
    ]));
  }

  static fromModel(file: VideoModel) {
    return new VideoDto(file);
  }
}
