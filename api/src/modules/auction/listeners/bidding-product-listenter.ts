import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService, QueueEvent } from 'src/kernel';
import { Model } from 'mongoose';
import { EVENT } from 'src/kernel/constants';
import { UserService } from 'src/modules/user/services';
import { BIDDING_PRODUCT_CHANNEL } from '../constants';
import { BID_MODEL_PROVIDER_PRODUCT } from '../providers/bidding-product.provider';
import { BiddingProductModel } from '../models';

const BIDDING_TOPIC = 'BIDDING_TOPIC';

@Injectable()
export class UpdateStatusBiddingProductListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(BID_MODEL_PROVIDER_PRODUCT)
    private readonly biddingModel: Model<BiddingProductModel>
  ) {
    this.queueEventService.subscribe(
      BIDDING_PRODUCT_CHANNEL,
      BIDDING_TOPIC,
      this.handle.bind(this)
    );
  }

  public async handle(event: QueueEvent) {
    if (event.eventName !== EVENT.CREATED) {
      return;
    }
    const { bidding } = event.data;
    // update status/refund old bidding
    await this.biddingModel.updateMany({
      objectType: bidding.objectType,
      objectId: bidding.objectId,
      status: 'created',
      _id: { $ne: bidding._id }
    }, { $set: { status: 'failed' } });
    const storedBalanceBiddings = await this.biddingModel.find({
      objectType: bidding.objectType,
      objectId: bidding.objectId,
      paymentStatus: 'stored',
      _id: { $ne: bidding._id }
    });
    if (storedBalanceBiddings.length) {
      await storedBalanceBiddings.reduce(async (lp, _bidding) => {
        await lp;
        await this.biddingModel.updateOne({
          _id: _bidding._id
        }, { $set: { paymentStatus: 'refunded' } });
        await this.userService.increaseBufferBalance(_bidding.createdBy, -1 * _bidding.price);
        await this.userService.increaseBalance(_bidding.createdBy, _bidding.price);
      }, Promise.resolve());
    }
  }
}
