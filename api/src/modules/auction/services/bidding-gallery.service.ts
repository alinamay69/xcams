/* eslint-disable no-param-reassign */
import {
  HttpException,
  Inject,
  Injectable,
  forwardRef
} from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { Model } from 'mongoose';
import {
  EntityNotFoundException,
  QueueEvent,
  QueueEventService
} from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { GalleryService } from 'src/modules/performer-assets/services';
import { PerformerDto } from 'src/modules/performer/dtos';
import { PerformerService } from 'src/modules/performer/services';
import { UserService } from 'src/modules/user/services';
import { NotEnoughWalletException } from 'src/modules/payment/exceptions/not-enough-wallet.exception';
import { UserDto } from '../../user/dtos';
import { BIDDING_GALLERY_CHANNEL } from '../constants';
import { BiddingGalleryDto } from '../dtos';
import { BiddingGalleryModel } from '../models';
import { BiddingSearchRequest } from '../payloads/bidding-search.request';
import { BiddingGalleryCreatePayload } from '../payloads/bidding-gallery.payload';
import { BID_MODEL_PROVIDER_GALLERY } from '../providers/bidding-gallery.provider';

@Injectable()
export class BiddingGalleryService {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(BID_MODEL_PROVIDER_GALLERY)
    private readonly biddingGalleryModel: Model<BiddingGalleryModel>,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => GalleryService))
    private readonly galleryService: GalleryService
  ) { }

  public async find(query: any) {
    return this.biddingGalleryModel.find(query);
  }

  public async findWithSortAndLimit(query: any, sort: any, limit: number) {
    return this.biddingGalleryModel.find(query).sort(sort).limit(limit);
  }

  public async searchBiddings(
    req: BiddingSearchRequest
  ): Promise<BiddingGalleryDto[]> {
    const query = {} as any;
    if (req.q) {
      const regexp = new RegExp(
        req.q.toLowerCase().replace(/[^a-zA-Z0-9 ]/g, ''),
        'i'
      );
      query.$or = [
        {
          name: { $regex: regexp }
        },
        {
          username: { $regex: regexp }
        }
      ];
    }
    if (req.objectId) {
      query.objectId = req.objectId;
    }
    if (req.status) {
      query.status = req.status;
    }
    const data = await this.biddingGalleryModel
      .find(query)
      .sort({ price: -1 })
      .limit(req.limit ? Number(req.limit) : 10)
      .skip(Number(req.offset));
    const dtos = data.map((item) => new BiddingGalleryDto(item));
    const userIds = data.map((d) => d.createdBy);
    if (userIds.length) {
      const users = await this.userService.findByIds(userIds);
      dtos.forEach((dto) => {
        const creator = users.find((u) => u._id.equals(dto.createdBy));
        if (creator) dto.creator = new UserDto(creator).toResponse();
      });
    }
    return dtos;
  }

  public async create(
    data: BiddingGalleryCreatePayload,
    user: UserDto
  ): Promise<BiddingGalleryDto> {
    const [performer, gallery] = await Promise.all([
      this.performerService.findById(data.performerId),
      this.galleryService.findById(data.objectId)
    ]);
    if (!performer || !gallery || (!gallery.isAuction)) {
      throw new EntityNotFoundException();
    }
    if (new Date(gallery.auctionEnd) <= new Date()) {
      throw new HttpException('Auction ended', 400);
    }
    const currentAuctionPrice = await this.getMaxPrice(data.objectId);
    const { price } = data;
    if (currentAuctionPrice + gallery.minBidIncrement > price) {
      throw new HttpException(`Your offer price must be atleast at $${currentAuctionPrice + gallery.minBidIncrement} or more!`, 400);
    }
    if (user.balance < price) {
      throw new NotEnoughWalletException();
    }
    const bidding = { ...data } as any;
    const existBidding = await this.biddingGalleryModel.findOne({
      objectType: bidding.objectType,
      objectId: bidding.objectId,
      price: bidding.price,
      performerId: bidding.performerId
    });
    if (existBidding) throw new HttpException(`${existBidding.createdBy.equals(user._id) ? 'You have' : 'Someone has'} bidded with given price already!`, 400);
    bidding.createdBy = user._id;
    bidding.createdAt = new Date();
    bidding.updatedAt = new Date();
    bidding.isUserBided = true;
    await this.userService.increaseBufferBalance(user._id, data.price);
    await this.userService.increaseBalance(user._id, -1 * data.price);
    const _bidding = await this.biddingGalleryModel.create(bidding);
    await this.queueEventService.publish(
      new QueueEvent({
        channel: BIDDING_GALLERY_CHANNEL,
        eventName: EVENT.CREATED,
        data: {
          bidding: _bidding,
          creator: user,
          performer: new PerformerDto(performer).toResponse(),
          gallery
        }
      })
    );
    return { ...new BiddingGalleryDto(_bidding) };
  }

  public async getMaxPrice(galleryId: string | ObjectId) {
    const max = await this.biddingGalleryModel.aggregate([
      { $match: { objectId: toObjectId(galleryId) } },
      {
        $group: {
          _id: '$objectId',
          max: {
            $max: '$price'
          }
        }
      }
    ]);
    return (max && max.length && max[0].max) || 0;
  }

  public async checkExistBid(galleryId: string | ObjectId) {
    const count = await this.biddingGalleryModel.countDocuments({
      objectId: galleryId
    });
    return count > 0;
  }
}
