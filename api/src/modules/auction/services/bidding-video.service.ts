/* eslint-disable no-param-reassign */
import {
  Injectable, Inject, forwardRef, HttpException
} from '@nestjs/common';
import {
  QueueEventService, QueueEvent, EntityNotFoundException
} from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { Model } from 'mongoose';
import { PerformerService } from 'src/modules/performer/services';
import { UserService } from 'src/modules/user/services';
import { ObjectId } from 'mongodb';
import { VideoService } from 'src/modules/performer-assets/services';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { PerformerDto } from 'src/modules/performer/dtos';
import { NotEnoughWalletException } from 'src/modules/payment/exceptions/not-enough-wallet.exception';
import { UserDto } from '../../user/dtos';
import { BiddingVideoCreatePayload } from '../payloads';
import { BIDDING_VIDEO_CHANNEL } from '../constants';
import { BiddingSearchRequest } from '../payloads/bidding-search.request';
import { BiddingVideoModel } from '../models';
import { BiddingVideoDto } from '../dtos/bidding-video.dto';
import { BID_MODEL_PROVIDER_VIDEO } from '../providers/bidding-video.provider';

@Injectable()
export class BiddingVideoService {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(BID_MODEL_PROVIDER_VIDEO)
    private readonly biddingVideoModel: Model<BiddingVideoModel>,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => VideoService))
    private readonly videoService: VideoService
  ) { }

  public async find(query: any) {
    return this.biddingVideoModel.find(query);
  }

  public async findWithSortAndLimit(query: any, sort: any, limit: number) {
    return this.biddingVideoModel.find(query).sort(sort).limit(limit);
  }

  public async searchBiddings(
    req: BiddingSearchRequest
  ): Promise<BiddingVideoDto[]> {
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
    const data = await this.biddingVideoModel
      .find(query)
      .sort({ price: -1 })
      .limit(req.limit ? Number(req.limit) : 10)
      .skip(Number(req.offset));
    const dtos = data.map((item) => new BiddingVideoDto(item));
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
    data: BiddingVideoCreatePayload,
    user: UserDto
  ): Promise<BiddingVideoDto> {
    const [performer, video] = await Promise.all([
      this.performerService.findById(data.performerId),
      this.videoService.findById(data.objectId)
    ]);
    if (!performer || !video || (!video.isAuction)) {
      throw new EntityNotFoundException();
    }
    if (new Date(video.auctionEnd) <= new Date() || video.auctionStatus === 'ended') {
      throw new HttpException('Auction ended', 400);
    }
    const currentAuctionPrice = await this.getMaxPrice(data.objectId);
    const { price } = data;
    if (currentAuctionPrice + video.minBidIncrement > price) {
      throw new HttpException(`Your offer price must be at least at $${currentAuctionPrice + video.minBidIncrement} or more!`, 400);
    }
    if (user.balance < price) {
      throw new NotEnoughWalletException();
    }
    const bidding = { ...data } as any;
    const existBidding = await this.biddingVideoModel.findOne({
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
    const _bidding = await this.biddingVideoModel.create(bidding);
    await this.queueEventService.publish(
      new QueueEvent({
        channel: BIDDING_VIDEO_CHANNEL,
        eventName: EVENT.CREATED,
        data: {
          bidding: _bidding,
          creator: user,
          performer: new PerformerDto(performer).toResponse(),
          video
        }
      })
    );
    return { ...new BiddingVideoDto(_bidding) };
  }

  public async getMaxPrice(videoId: string | ObjectId) {
    const max = await this.biddingVideoModel.aggregate([
      { $match: { objectId: toObjectId(videoId) } },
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

  public async checkExistBid(videoId: string | ObjectId) {
    const count = await this.biddingVideoModel.countDocuments({
      objectId: videoId
    });
    return count > 0;
  }
}
