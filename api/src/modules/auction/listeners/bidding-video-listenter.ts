import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService, QueueEvent } from 'src/kernel';
import { Model } from 'mongoose';
import { EVENT } from 'src/kernel/constants';
import { UserService } from 'src/modules/user/services';
import { BIDDING_VIDEO_CHANNEL } from '../constants';
import { BiddingVideoModel } from '../models';
import { BID_MODEL_PROVIDER_VIDEO } from '../providers/bidding-video.provider';

const BIDDING_VIDEO_TOPIC = 'BIDDING_VIDEO_TOPIC';
@Injectable()
export class UpdateStatusBiddingVideoListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(BID_MODEL_PROVIDER_VIDEO)
    private readonly biddingVideoModel: Model<BiddingVideoModel>
  ) {
    this.queueEventService.subscribe(
      BIDDING_VIDEO_CHANNEL,
      BIDDING_VIDEO_TOPIC,
      this.handle.bind(this)
    );
  }

  public async handle(event: QueueEvent) {
    if (event.eventName !== EVENT.CREATED) {
      return;
    }
    const { bidding } = event.data;
    if (bidding.objectType !== 'video') return;
    // update status/refund old bidding
    await this.biddingVideoModel.updateMany({
      _id: { $ne: bidding._id },
      status: 'created'
    }, { $set: { status: 'failed' } });
    const storedBalanceBiddings = await this.biddingVideoModel.find({
      _id: { $ne: bidding._id },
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
}
