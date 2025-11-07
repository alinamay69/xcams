import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService, QueueEvent } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { UserService } from 'src/modules/user/services';
import { MailerService } from 'src/modules/mailer';
import { BIDDING_TYPE, BIDDING_VIDEO_CHANNEL } from 'src/modules/auction/constants';
import { BiddingVideoService } from 'src/modules/auction/services';
import { VideoDto } from 'src/modules/performer-assets/dtos';
import { NotificationService } from '../services/notification.service';
import { NOTIFICATION_CHANNEL } from '../constants';

const BIDDING_VIDEO_NOTIFICATION_TOPIC = 'BIDDING_VIDEO_NOTIFICATION_TOPIC';
@Injectable()
export class NewBiddingVideoNotificationListener {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => BiddingVideoService))
    private readonly biddingVideoService: BiddingVideoService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly mailerService: MailerService
  ) {
    this.queueEventService.subscribe(
      BIDDING_VIDEO_CHANNEL,
      BIDDING_VIDEO_NOTIFICATION_TOPIC,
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
    const video = event.data as VideoDto;
    // update status/refund old bidding
    const biddings = await this.biddingVideoService.find({
      objectId: video._id,
      objectType: BIDDING_TYPE.VIDEO,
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
        const title = `There is new bidding for video${video.title ? ` - "${video.title}" - which you have bidded!` : ' which you have bidded!'}. Your wallet have been refunded!`;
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
          subject: 'New bidding for auction video',
          to: user.email,
          data: {
            user: user.username,
            videoName: video.title
          },
          template: 'new-bidding-video-auction-user'
        });
      }, Promise.resolve());
    }
    const notification = await this.notificationService.create({
      type: 'bidding',
      action: 'bidding',
      userId: performer._id,
      refId: bidding.objectId,
      createdBy: creator._id,
      title: `There is new bidding for your video${video.title ? ` - "${video.title}"` : ''}!`,
      message: '',
      thumbnail: creator.avatar || ''
    });
    await this.queueEventService.publish({
      eventName: EVENT.CREATED,
      channel: NOTIFICATION_CHANNEL,
      data: notification
    });
    performer.email && await this.mailerService.send({
      subject: 'New bidding for auction video',
      to: performer.email,
      data: {
        performer: performer.username,
        videoName: video.title
      },
      template: 'new-bidding-video-auction-performer'
    });
  }
}