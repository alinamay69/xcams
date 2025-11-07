import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class VideoModel extends Document {
  performerId: ObjectId;

  fileId: ObjectId;

  isSaleVideo: boolean;

  isLiked: boolean;
  
  isAddProductLink: boolean;

  type: string;

  title: string;

  description: string;

  status: string;

  processing: boolean;

  thumbnailId: ObjectId;

  trailerId: ObjectId;

  token: number;

  productId: string;

  createdBy: ObjectId;

  updatedBy: ObjectId;

  createdAt: Date;

  updatedAt: Date;

  stats: {
    likes: number;
    comments: number
  };
  
  isAuction: boolean;

  auctionStatus: string;

  minBidIncrement: number;

  auctionEnd: Date;
}
