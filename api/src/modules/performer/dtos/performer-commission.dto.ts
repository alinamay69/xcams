import { ObjectId } from 'mongodb';
import { pick } from 'lodash';

export interface ICommissionSetting {
  _id?: ObjectId;
  performerId: ObjectId;
  tipCommission: number;
  privateCallCommission: number;
  groupCallCommission: number;
  productCommission: number;
  albumCommission: number;
  videoCommission: number;
  customVideoCommission: number;
  studioCommission: number;
  memberCommission: number;
  eventPassCommission: number;
  snapchatCommission: number;
  auctionVideoCommission?: number;
  auctionProductCommission?: number;
  auctionGalleryCommission?: number;
  messageCommission?: number;
}

export class PerformerCommissionDto {
  _id: ObjectId;

  performerId: ObjectId;

  tipCommission: number;

  privateCallCommission: number;

  groupCallCommission: number;

  productCommission: number;

  albumCommission: number;

  videoCommission: number;

  eventPassCommission: number;

  customVideoCommission: number;

  studioCommission: number;

  memberCommission: number;

  messageCommission: number;

  snapchatCommission: number;

  createdBy: ObjectId;

  updatedBy: ObjectId;

  createdAt: Date;

  updatedAt: Date;

  auctionProductCommission: number;

  auctionVideoCommission: number;

  auctionGalleryCommission: number;

  constructor(data?: Partial<PerformerCommissionDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'performerId',
        'tipCommission',
        'privateCallCommission',
        'groupCallCommission',
        'productCommission',
        'albumCommission',
        'videoCommission',
        'customVideoCommission',
        'studioCommission',
        'memberCommission',
        'eventPassCommission',
        'snapchatCommission',
        'createdBy',
        'updatedBy',
        'createdAt',
        'updatedAt',
        'auctionProductCommission',
        'auctionVideoCommission',
        'auctionGalleryCommission',
        'messageCommission'
      ])
    );
  }
}
