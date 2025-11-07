import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService, QueueEvent } from 'src/kernel';
import { Model } from 'mongoose';
import { EVENT } from 'src/kernel/constants';
import { UserService } from 'src/modules/user/services';
import { MailerService } from 'src/modules/mailer';
import { PerformerService } from 'src/modules/performer/services';
import { PurchaseItemService } from 'src/modules/purchased-item/services';
import { UserDto } from 'src/modules/user/dtos';
import { BiddingVideoModel } from '../models';
import { BID_MODEL_PROVIDER_VIDEO } from '../providers/bidding-video.provider';

const PERFORMER_AUCTION_VIDEO_ENDED_TOPIC = 'PERFORMER_AUCTION_VIDEO_ENDED_TOPIC';
export const PERFORMER_AUCTION_VIDEO_ENDED_CHANNEL = 'PERFORMER_AUCTION_VIDEO_ENDED_CHANNEL'
@Injectable()
export class AuctionVideoEndedListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(BID_MODEL_PROVIDER_VIDEO)
    private readonly biddingVideoModel: Model<BiddingVideoModel>,
    @Inject(forwardRef(() => PurchaseItemService))
    private readonly paymentWalletService: PurchaseItemService,
    private readonly mailerService: MailerService
  ) {
    this.queueEventService.subscribe(
      PERFORMER_AUCTION_VIDEO_ENDED_CHANNEL,
      PERFORMER_AUCTION_VIDEO_ENDED_TOPIC,
      this.handle.bind(this)
    );
  }

  async handle(event: QueueEvent) {
    if (event.eventName !== EVENT.UPDATED) {
      return;
    }
    const { video } = event.data;
    const bidding = await this.biddingVideoModel.find({ objectId: video._id }).sort({ price: -1 }).limit(1);
    if (!bidding || !bidding[0]?._id) return;
    this.handleUserFail();
    this.handleUserSuccess(bidding[0], video);
    bidding[0].isUserBided = false;
    bidding[0].save();
  }

  public async handleUserFail() {
    await this.biddingVideoModel.updateMany({
      status: 'created'
    }, { $set: { status: 'failed' } });
    const storedBalanceBiddings = await this.biddingVideoModel.find({
      paymentStatus: 'stored'
    });
    if (storedBalanceBiddings.length) {
      await storedBalanceBiddings.reduce(async (lp, _bidding) => {
        await lp;
        await this.biddingVideoModel.updateOne({
          _id: _bidding._id
        }, { $set: { paymentStatus: 'refunded' } });
        await this.userService.increaseBufferBalance(_bidding.createdBy, -1 * _bidding.price);
        await this.userService.increaseBalance(_bidding.createdBy, _bidding.price);
      }, Promise.resolve());
    }
  }

  public async handleUserSuccess(bidding: any, video: any) {
    const user = await this.userService.findById(bidding?.createdBy);
    if (!user) return;
    await this.paymentWalletService.purchaseAuction(video._id,new UserDto(user));
    await this.biddingVideoModel.updateMany({ _id: bidding?._id }, {
      $set: {
        status: 'successful',
        paymentStatus: 'charged'
      }
    });
    user.email && await this.mailerService.send({
      subject: 'Auction video winner',
      to: user.email,
      data: {
        user: user.username,
        videoName: video.name
      },
      template: 'user-auction-video-winner'
    });
    const performer = await this.performerService.findById(video.performerId);
    if (!performer?.email) return;
    performer.email && await this.mailerService.send({
      subject: 'Auction video winner',
      to: performer.email,
      data: {
        user: user.username,
        performer: performer.username,
        videoName: video.name
      },
      template: 'model-auction-video-winner'
    });
  }
}
