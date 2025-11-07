import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class GalleryModel extends Document {
  performerId: ObjectId;

  galleryId: ObjectId;

  type: string;

  name: string;

  stats: {
    likes: number;
    comments: number
  };

  description: string;

  status: string;

  coverPhotoId: ObjectId;

  slug: string;

  token: number;

  numOfItems: number;

  createdBy: ObjectId;

  updatedBy: ObjectId;

  createdAt: Date;

  updatedAt: Date;

  isSale: boolean;

  isLiked: boolean;

  isAuction:boolean;

  auctionEnd:Date;

  auctionStatus: string;

  minBidIncrement: number

}
