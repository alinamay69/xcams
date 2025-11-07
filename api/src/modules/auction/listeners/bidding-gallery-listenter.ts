import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService, QueueEvent } from 'src/kernel';
import { Model } from 'mongoose';
import { EVENT } from 'src/kernel/constants';
import { UserService } from 'src/modules/user/services';
import { BIDDING_GALLERY_CHANNEL } from '../constants';
import { BiddingGalleryModel } from '../models';
import { BID_MODEL_PROVIDER_GALLERY } from '../providers/bidding-gallery.provider';

const BIDDING_GALLERY_TOPIC = 'BIDDING_GALLERY_TOPIC';
@Injectable()
export class UpdateStatusBiddingGalleryListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(BID_MODEL_PROVIDER_GALLERY)
    private readonly biddingGalleryModel: Model<BiddingGalleryModel>
  ) {
    this.queueEventService.subscribe(
      BIDDING_GALLERY_CHANNEL,
      BIDDING_GALLERY_TOPIC,
      this.handle.bind(this)
    );
  }

  public async handle(event: QueueEvent) {
    if (event.eventName !== EVENT.CREATED) {
      return;
    }
    const { bidding } = event.data;
    if (bidding.objectType !== 'gallery') return;
    // update status/refund old bidding
    await this.biddingGalleryModel.updateMany({
      _id: { $ne: bidding._id },
      status: 'created'
    }, { $set: { status: 'failed' } });
    const storedBalanceBiddings = await this.biddingGalleryModel.find({
      _id: { $ne: bidding._id },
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
}
