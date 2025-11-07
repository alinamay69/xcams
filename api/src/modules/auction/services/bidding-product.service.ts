/* eslint-disable no-param-reassign */
import {
  Injectable, Inject, forwardRef, HttpException,
  BadRequestException
} from '@nestjs/common';
import {
  QueueEventService, QueueEvent, EntityNotFoundException
} from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { Model } from 'mongoose';
import { PerformerService } from 'src/modules/performer/services';
import { UserService } from 'src/modules/user/services';
import { ObjectId } from 'mongodb';
import { ProductService } from 'src/modules/performer-assets/services';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { PerformerDto } from 'src/modules/performer/dtos';
import { NotEnoughWalletException } from 'src/modules/payment/exceptions/not-enough-wallet.exception';
import { UserDto } from '../../user/dtos';
import { BiddingProductCreatePayload } from '../payloads';
import { BiddingProductModel } from '../models';
import { BIDDING_PRODUCT_CHANNEL } from '../constants';
import { BiddingProductDto } from '../dtos';
import { BiddingSearchRequest } from '../payloads/bidding-search.request';
import { BID_MODEL_PROVIDER_PRODUCT } from '../providers/bidding-product.provider';

@Injectable()
export class BiddingProductService {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(BID_MODEL_PROVIDER_PRODUCT)
    private readonly biddingProductModel: Model<BiddingProductModel>,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => ProductService))
    private readonly productService: ProductService
  ) { }

  public async find(query: any) {
    return this.biddingProductModel.find(query);
  }

  public async findWithSortAndLimit(query: any, sort: any, limit: number) {
    return this.biddingProductModel.find(query).sort(sort).limit(limit);
  }

  public async searchBiddings(
    req: BiddingSearchRequest
  ): Promise<BiddingProductDto[]> {
    const query = {} as any;

    if (!req.objectId) throw new EntityNotFoundException();
    if (req.objectId) { query.objectId = req.objectId }

    const data = await this.biddingProductModel
      .find(query)
      .sort({ price: -1 })
      .limit(req.limit ? Number(req.limit) : 10)
      .skip(Number(req.offset));

    const dtos = data ? data.map((item) => new BiddingProductDto(item)) : [];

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
    data: BiddingProductCreatePayload,
    user: UserDto
  ): Promise<BiddingProductDto> {
    const [performer, product] = await Promise.all([
      this.performerService.findById(data.performerId),
      this.productService.findById(data.objectId)
    ]);

    if (!performer || !product || !product.isAuction) {
      throw new EntityNotFoundException();
    }

    if ((product.type === 'physical' && !user.deliveryAddress) || (product.type === 'physical' && !user.postalCode)) {
      throw new BadRequestException('Please update delivery address and postal code in your profile to be able to participate in product auction!')
    }

    if (new Date(product.auctionEnd) <= new Date()) {
      throw new HttpException('Auction ended', 400);
    }

    const currentAuctionPrice = await this.getMaxPrice(data.objectId);

    const { price } = data;

    if (currentAuctionPrice + product.minBidIncrement > price) {
      throw new HttpException(`Your offer price must be atleast at $${currentAuctionPrice + product.minBidIncrement} or more!`, 400);
    }

    if (user.balance < price) {
      throw new NotEnoughWalletException();
    }

    const bidding = { ...data } as any;

    const existBidding = await this.biddingProductModel.findOne({
      objectType: bidding.objectType,
      objectId: bidding.objectId,
      price: bidding.price,
      performerId: bidding.performerId
    });

    if (existBidding) throw new HttpException(`${existBidding.createdBy.equals(user._id) ? 'You have' : 'Someone has'} bidded with given price already!`, 400);

    bidding.createdBy = user._id;
    bidding.createdAt = new Date();
    bidding.updatedAt = new Date();
    await this.userService.increaseBufferBalance(user._id, data.price);
    await this.userService.increaseBalance(user._id, -1 * data.price);
    const _bidding = await this.biddingProductModel.create(bidding);
    await this.queueEventService.publish(
      new QueueEvent({
        channel: BIDDING_PRODUCT_CHANNEL,
        eventName: EVENT.CREATED,
        data: {
          bidding: _bidding,
          creator: user,
          performer: new PerformerDto(performer).toResponse(),
          product
        }
      })
    );
    return { ...new BiddingProductDto(_bidding) };
  }

  public async getMaxPrice(productId: string | ObjectId) {
    const max = await this.biddingProductModel.aggregate([
      { $match: { objectId: toObjectId(productId) } },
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
}
