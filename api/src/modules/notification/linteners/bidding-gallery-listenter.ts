import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService, QueueEvent } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { UserService } from 'src/modules/user/services';
import { MailerService } from 'src/modules/mailer';
import { BIDDING_GALLERY_CHANNEL, BIDDING_TYPE } from 'src/modules/auction/constants';
import { GalleryDto } from 'src/modules/performer-assets/dtos';
import { BiddingGalleryService } from 'src/modules/auction/services/bidding-gallery.service';
import { NotificationService } from '../services/notification.service';
import { NOTIFICATION_CHANNEL } from '../constants';

const BIDDING_GALLERY_NOTIFICATION_TOPIC = 'BIDDING_GALLERY_NOTIFICATION_TOPIC';
@Injectable()
export class NewBiddingGalleryNotificationListener {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => BiddingGalleryService))
    private readonly biddingGalleryService: BiddingGalleryService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly mailerService: MailerService
  ) {
    this.queueEventService.subscribe(
      BIDDING_GALLERY_CHANNEL,
      BIDDING_GALLERY_NOTIFICATION_TOPIC,
      this.handle.bind(this)
    );
  }

  public async handle(event: QueueEvent) {
    if (event.eventName !== EVENT.CREATED) {
      return;
    }
    const {
      bidding, performer, creator
    } = event.data;
    const gallery = event.data as GalleryDto;
    // update status/refund old bidding
    const biddings = await this.biddingGalleryService.find({
      objectId: gallery._id,
      objectType: BIDDING_TYPE.GALLERY,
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
        const title = `There is new bidding for gallery${gallery.name ? ` - "${gallery.name}" - which you have bidded!` : ' which you have bidded!'}. Your wallet have been refunded!`;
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
          subject: 'New bidding for auction gallery',
          to: user.email,
          data: {
            user: user.username,
            galleryName: gallery.name
          },
          template: 'new-bidding-gallery-auction-user'
        });
      }, Promise.resolve());
    }
    const notification = await this.notificationService.create({
      type: 'bidding',
      action: 'bidding',
      userId: performer._id,
      refId: bidding.objectId,
      createdBy: creator._id,
      title: `There is new bidding for your gallery${gallery.name ? ` - "${gallery.name}"` : ''}!`,
      message: '',
      thumbnail: creator.avatar || ''
    });
    await this.queueEventService.publish({
      eventName: EVENT.CREATED,
      channel: NOTIFICATION_CHANNEL,
      data: notification
    });
    performer.email && await this.mailerService.send({
      subject: 'New bidding for auction gallery',
      to: performer.email,
      data: {
        performer: performer.username,
        galleryName: gallery.name
      },
      template: 'new-bidding-gallery-auction-performer'
    });
  }
}