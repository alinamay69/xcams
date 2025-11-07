import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { QueueEvent, QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { FileDto } from 'src/modules/file';
import { PerformerService } from 'src/modules/performer/services';
import { UserService } from 'src/modules/user/services';
import { MailerService } from 'src/modules/mailer';
import { VideoDto } from 'src/modules/performer-assets/dtos';
import { NotificationService } from '../services/notification.service';
import { NOTIFICATION_CHANNEL } from '../constants';

const PERFORMER_COUNT_VIDEO_CHANNEL_TOPIC = 'PERFORMER_COUNT_VIDEO_CHANNEL_TOPIC';
export const PERFORMER_COUNT_VIDEO_CHANNEL = 'PERFORMER_COUNT_VIDEO_CHANNEL';
@Injectable()
export class AuctionVideoNotificationListener {
  private logger = new Logger(AuctionVideoNotificationListener.name);

  constructor(
    private readonly notificationService: NotificationService,
    private readonly queueEventService: QueueEventService,
    private readonly userService: UserService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    private readonly mailService: MailerService
  ) {
    this.queueEventService.subscribe(
      PERFORMER_COUNT_VIDEO_CHANNEL,
      PERFORMER_COUNT_VIDEO_CHANNEL_TOPIC,
      this.handler.bind(this)
    );
  }

  async handler(event: QueueEvent) {
    try {
      const { eventName } = event;
      const video = event.data as VideoDto;
      const {
        _id, newAuction, performerId, status
      } = event.data;
      if ([EVENT.CREATED, EVENT.UPDATED].includes(eventName) && !newAuction && status !== 'active') return;
      const performer = await this.performerService.findById(performerId);
      const avatar = FileDto.getPublicUrl(performer.avatarPath);
      // notify to all subscribers
      const users = await this.userService.find({
        status: 'active'
      });
      if (!users.length) return;
      await users.reduce(async (lp, user) => {
        await lp;
        const title = `${performer.username} uploaded a new auction video "${video.title}"`;
        const notification = await this.notificationService.create({
          type: 'auction',
          action: 'created',
          userId: user._id,
          refId: _id,
          createdBy: performerId,
          title,
          message: '',
          thumbnail: avatar
        });
        await this.queueEventService.publish({
          eventName: EVENT.CREATED,
          channel: NOTIFICATION_CHANNEL,
          data: notification
        });
        user.email && video.isAuction && video.status === 'active' && await this.mailService.send({
          subject: 'New auction video',
          to: user.email,
          data: {
            user: user.username,
            videoName: video.title,
            performer: performer.username
          },
          template: 'new-auction-video'
        });
        return Promise.resolve();
      }, Promise.resolve());
    } catch (e) {
      this.logger.error(e);
    }
  }
}