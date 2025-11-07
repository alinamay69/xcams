import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService, QueueEvent, EntityNotFoundException } from 'src/kernel';
import { Model } from 'mongoose';
import { EVENT } from 'src/kernel/constants';
import { UserService } from 'src/modules/user/services';
import { MailerService } from 'src/modules/mailer';
import { PerformerService } from 'src/modules/performer/services';
import { UserDto } from 'src/modules/user/dtos';
import { PurchaseItemService } from 'src/modules/purchased-item/services';
import { ProductDto } from 'src/modules/performer-assets/dtos';
import { NOTIFICATION_CHANNEL } from 'src/modules/notification/constants';
import { PerformerDto } from 'src/modules/performer/dtos';
import { NotificationService } from 'src/modules/notification/services';
import { ObjectId } from 'mongodb';
import { BiddingProductModel } from '../models';
import { BID_MODEL_PROVIDER_PRODUCT } from '../providers';
import { PERFORMER_AUCTION_PRODUCT_ENDED_CHANNEL, PERFORMER_AUCTION_PRODUCT_ENDED_TOPIC } from '../constants';
import { BiddingProductService } from '../services';

@Injectable()
export class AuctionProductEndedListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => BiddingProductService))
    private readonly biddingProductService: BiddingProductService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(BID_MODEL_PROVIDER_PRODUCT)
    private readonly biddingProductModel: Model<BiddingProductModel>,
    private readonly mailerService: MailerService,
    @Inject(forwardRef(() => PurchaseItemService))
    private readonly paymentWalletService: PurchaseItemService,
    @Inject(forwardRef(() => NotificationService))
    private readonly notificationService: NotificationService
  ) {
    this.queueEventService.subscribe(
      PERFORMER_AUCTION_PRODUCT_ENDED_CHANNEL,
      PERFORMER_AUCTION_PRODUCT_ENDED_TOPIC,
      this.handle.bind(this)
    );
  }

  public async handle(event: QueueEvent) {
    if (event.eventName !== EVENT.UPDATED) return; 
    const { product } = event.data;
    if (!product) return;

    try {
      const highestBid = await this.biddingProductService.findWithSortAndLimit(
        { objectId: new ObjectId(product._id), status: 'created', paymentStatus: 'stored' },
        { price: -1 },
        1
      );
      
      if (!highestBid?.[0]?._id) return;
      const _highestBid = highestBid[0];

      this.handlingFailedAuctions(_highestBid);
      this.handlingAuctionSuccessful(_highestBid, product);

      _highestBid.isUserBided = false;
      _highestBid.save();
    } catch (e) {
      throw new Error(e)
    }
  }

  private async handlingFailedAuctions(highestBid: any) {
    // Update status for all auctions except top 1
    await this.biddingProductModel.updateMany(
      {
        objectType: highestBid.objectType,
        objectId: highestBid.objectId,
        status: 'created',
        _id: { $ne: highestBid._id }
      },
      {
        $set: { status: 'failed' }
      }
    );

    // find all auctions with stored payment status except top 1 auction
    const storedBalanceBiddings = await this.biddingProductModel.find(
      {
        objectType: highestBid.objectType,
        objectId: highestBid.objectId,
        status: 'stored',
        _id: { $ne: highestBid._id }
      }
    );

    if (storedBalanceBiddings.length) {
      const updateRefunds = storedBalanceBiddings.map(async (_bidding) => {
        await this.biddingProductModel.updateOne({ _id: _bidding._id }, { $set: { paymentStatus: 'refunded' } });
        await this.userService.increaseBufferBalance(_bidding.createdBy, -1 * _bidding.price);
        await this.userService.increaseBalance(_bidding.createdBy, _bidding.price);
      });
      
      await Promise.all(updateRefunds);
    }
  }

  private async handlingAuctionSuccessful(highestBid: any, product: ProductDto) {
    const user = await this.userService.findById(highestBid.createdBy);
    if (!user) throw new EntityNotFoundException();
    await this.userService.increaseBufferBalance(highestBid.createdBy, -1 * highestBid.price);
    await this.userService.increaseBalance(highestBid.createdBy, highestBid.price);

    const performer = await this.performerService.findById(product.performerId);
    if (!performer) throw new EntityNotFoundException();

    // Buy product, create order, earning history, Product purchase history
    await this.paymentWalletService.purchaseAuctionProducts(product._id, new UserDto(user));

    // Update charging status for top 1 auction
    await this.biddingProductModel.updateOne({ _id: highestBid._id }, { $set: { status: 'successful', paymentStatus: 'charged' }});

    // Notice to user
    const userDto = new UserDto(user).toResponse();
    const noticeToUser = await this.notificationService.create({
      type: 'auction_ended',
      action: 'auction_ended',
      userId: user._id,
      refId: highestBid.objectId,
      createdBy: user._id,
      title: `You are winner of auction product - "${product.name}"`,
      message: '',
      thumbnail: userDto.avatar || ''
    });
    await this.queueEventService.publish({ eventName: EVENT.CREATED, channel: NOTIFICATION_CHANNEL, data: noticeToUser });

    // Notice to model
    const performerDto = new PerformerDto(performer).toResponse();
    const noticeToModel = await this.notificationService.create({
      type: 'auction_ended',
      action: 'auction_ended',
      userId: performerDto._id,
      refId: highestBid.objectId,
      createdBy: user._id,
      title: `${user.username} is the winner of your auction product - "${product.name}"`,
      message: '',
      thumbnail: userDto.avatar || ''
    });
    await this.queueEventService.publish({ eventName: EVENT.CREATED, channel: NOTIFICATION_CHANNEL, data: noticeToModel });

    user.email && await this.mailerService.send({
      subject: 'Announcement of product auction results',
      to: user.email,
      data: {
        user: user.username,
        productName: product.name
      },
      template: 'user-auction-product-winner'
    });

    performer.email && await this.mailerService.send({
      subject: 'Announcement of product auction results',
      to: performer.email,
      data: {
        user: user.username,
        performer: performer.username,
        productName: product.name
      },
      template: 'performer-auction-product-winner'
    });
  }
}
