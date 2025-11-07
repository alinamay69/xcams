import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService, QueueEvent } from 'src/kernel';
import { Model } from 'mongoose';
import { EVENT } from 'src/kernel/constants';
import { UserService } from 'src/modules/user/services';
import { MailerService } from 'src/modules/mailer';
import { PerformerService } from 'src/modules/performer/services';
import { PurchaseItemService } from 'src/modules/purchased-item/services';
import { PERFORMER_AUCTION_GALLERY_ENDED_CHANNEL } from 'src/modules/performer-assets/services';
import { BiddingGalleryModel } from '../models';
import { BID_MODEL_PROVIDER_GALLERY } from '../providers/bidding-gallery.provider';

const PERFORMER_AUCTION_GALLERY_ENDED_TOPIC = 'PERFORMER_AUCTION_GALLERY_ENDED_TOPIC';
@Injectable()
export class AuctionGalleryEndedListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(BID_MODEL_PROVIDER_GALLERY)
    private readonly biddingGalleryModel: Model<BiddingGalleryModel>,
    @Inject(forwardRef(() => PurchaseItemService))
    private readonly paymentWalletService: PurchaseItemService,
    private readonly mailerService: MailerService
  ) {
    this.queueEventService.subscribe(
      PERFORMER_AUCTION_GALLERY_ENDED_CHANNEL,
      PERFORMER_AUCTION_GALLERY_ENDED_TOPIC,
      this.handle.bind(this)
    );
  }

  async handle(event: QueueEvent) {
    if (event.eventName !== EVENT.UPDATED) {
      return;
    }
    const { gallery } = event.data;
    const bidding = await this.biddingGalleryModel.find({ objectId: gallery._id }).sort({ price: -1 }).limit(1);
    if (!bidding || !bidding[0]?._id) return;
    this.handleUserFaild();
    this.handleUserSuccess(bidding[0], gallery);
    bidding[0].isUserBided = false;
    await bidding[0].save();
  }

  public async handleUserFaild() {
    await this.biddingGalleryModel.updateMany({
      status: 'created'
    }, { $set: { status: 'failed' } });
    const storedBalanceBiddings = await this.biddingGalleryModel.find({
      paymentStatus: 'stored'
    });
    if (storedBalanceBiddings.length) {
      await storedBalanceBiddings.reduce(async (lp, _bidding) => {
        await lp;
        await this.biddingGalleryModel.updateOne({
          _id: _bidding._id
        }, { $set: { paymentStatus: 'refunded' } });
        await this.userService.increaseBufferBalance(_bidding.createdBy, -1 * _bidding.price);
        await this.userService.increaseBalance(_bidding.createdBy, _bidding.price);
      }, Promise.resolve());
    }
  }

  public async handleUserSuccess(bidding: any, gallery: any) {
    if(!bidding.isUserBided) return;
    const user = await this.userService.findById(bidding?.createdBy);
    if (!user) return;
    await this.paymentWalletService.buyPhotoGalleryAuction(gallery._id, user._id);
    await this.biddingGalleryModel.updateMany({ _id: bidding?._id }, {
      $set: {
        status: 'successful',
        paymentStatus: 'charged'
      }
    });
    user.email && await this.mailerService.send({
      subject: 'Auction gallery winner',
      to: user.email,
      data: {
        user: user.username,
        galleryName: gallery.name
      },
      template: 'user-auction-gallery-winner'
    });
    const performer = await this.performerService.findById(gallery.performerId);
    if (!performer?.email) return;
    performer.email && await this.mailerService.send({
      subject: 'Auction gallery winner',
      to: performer.email,
      data: {
        user: user.username,
        performer: performer.username,
        galleryName: gallery.name
      },
      template: 'model-auction-gallery-winner'
    });
  }
}
