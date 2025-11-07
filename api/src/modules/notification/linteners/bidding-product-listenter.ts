import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService, QueueEvent } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { BIDDING_PRODUCT_CHANNEL, BIDDING_TYPE } from 'src/modules/auction/constants';
import { UserService } from 'src/modules/user/services';
import { MailerService } from 'src/modules/mailer';
import { BiddingProductService } from 'src/modules/auction/services';
import { NotificationService } from '../services';
import { NOTIFICATION_CHANNEL } from '../constants';

const BIDDING_NOTIFICATION_TOPIC = 'BIDDING_NOTIFICATION_TOPIC';

@Injectable()
export class NewBiddingNotificationListener {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => BiddingProductService))
    private readonly biddingProductService: BiddingProductService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly mailerService: MailerService
  ) {
    this.queueEventService.subscribe(
      BIDDING_PRODUCT_CHANNEL,
      BIDDING_NOTIFICATION_TOPIC,
      this.handle.bind(this)
    );
  }

  public async handle(event: QueueEvent) {
    if (event.eventName !== EVENT.CREATED) {
      return;
    }
    const {
      bidding, performer, creator, product
    } = event.data;
    // update status/refund old bidding
    const biddings = await this.biddingProductService.find({
      objectId: product._id,
      objectType: BIDDING_TYPE.PRODUCT,
      _id: { $ne: bidding._id },
      createdBy: { $ne: bidding.createdBy }
    });
    if (biddings.length) {
      const userIds = biddings.map((b) => b.createdBy?.toString());
      const uniqUserIds = Array.from(new Set(userIds));
      await uniqUserIds.reduce(async (lp, userId) => {
        await lp;
        const user = await this.userService.findById(userId);
        if (!user) return;
        const title = `There is new bidding for product${product.name ? ` - "${product.name}" - which you have bidded!` : ' which you have bidded!'}. Your wallet have been refunded!`;
        const notification = await this.notificationService.create({
          type: 'bidding',
          action: 'bidding',
          userId,
          refId: bidding.objectId,
          createdBy: creator._id,
          title,
          message: '',
          thumbnail: creator.avatar || ''
        });
        await this.queueEventService.publish({
          eventName: EVENT.CREATED,
          channel: NOTIFICATION_CHANNEL,
          data: notification
        });
        user.email && await this.mailerService.send({
          subject: 'New bidding for auction product',
          to: user.email,
          data: {
            user: user.username,
            productName: product.name
          },
          template: 'new-bidding-auction-user'
        });
      }, Promise.resolve());
    }
    const notification = await this.notificationService.create({
      type: 'bidding',
      action: 'bidding',
      userId: performer._id,
      refId: bidding.objectId,
      createdBy: creator._id,
      title: `There is new bidding for your product${product.name ? ` - "${product.name}"` : ''}!`,
      message: '',
      thumbnail: creator.avatar || ''
    });
    await this.queueEventService.publish({
      eventName: EVENT.CREATED,
      channel: NOTIFICATION_CHANNEL,
      data: notification
    });
    performer.email && await this.mailerService.send({
      subject: 'New bidding for auction product',
      to: performer.email,
      data: {
        performer: performer.username,
        productName: product.name

      },
      template: 'new-bidding-auction-performer'
    });
  }
}
