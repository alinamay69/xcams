import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEvent, QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { PerformerDto } from 'src/modules/performer/dtos';
import { PerformerService } from 'src/modules/performer/services';
import { UserDto } from 'src/modules/user/dtos';
import { UserService } from 'src/modules/user/services';
import { BiddingGalleryService } from 'src/modules/auction/services/bidding-gallery.service';
import { PERFORMER_AUCTION_GALLERY_ENDED_CHANNEL } from 'src/modules/performer-assets/services';
import { NotificationService } from '../services/notification.service';
import { NOTIFICATION_CHANNEL } from '../constants';

const PERFORMER_AUCTION_GALLERY_ENDED_NOTIFICATION_TOPIC = 'PERFORMER_AUCTION_GALLERY_ENDED_NOTIFICATION_TOPIC';
@Injectable()
export class AuctionGalleryEndedNotificationListener {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => BiddingGalleryService))
    private readonly biddingGalleryService: BiddingGalleryService
  ) {
    this.queueEventService.subscribe(
      PERFORMER_AUCTION_GALLERY_ENDED_CHANNEL,
      PERFORMER_AUCTION_GALLERY_ENDED_NOTIFICATION_TOPIC,
      this.handle.bind(this)
    );
  }

  public async handle(event: QueueEvent) {
    if (event.eventName !== EVENT.UPDATED) {
      return;
    }
    const { gallery } = event.data;
    const bidding = await this.biddingGalleryService.findWithSortAndLimit({ objectId: gallery._id }, { price: -1 }, 1);
    if (!bidding || !bidding[0]?._id) return;
    const _bidding = bidding[0];
    const [user, performer] = await Promise.all([
      this.userService.findById(_bidding.createdBy),
      this.performerService.findById(gallery.performerId)
    ]);
    if (user) {
      const dto = new UserDto(user).toResponse();
      const title = `You are winner of auction gallery - "${gallery.name}"`;
      const notification = await this.notificationService.create({
        type: 'auction_ended',
        action: 'auction_ended',
        userId: user._id,
        refId: _bidding.objectId,
        createdBy: user._id,
        title,
        message: '',
        thumbnail: dto.avatar || ''
      });
      await this.queueEventService.publish({
        eventName: EVENT.CREATED,
        channel: NOTIFICATION_CHANNEL,
        data: notification
      });
      if (performer) {
        const dto2 = new PerformerDto(performer).toResponse();
        const title2 = `${user.username} is the winner of your auction gallery - "${gallery.name}"`;
        const notification2 = await this.notificationService.create({
          type: 'auction_ended',
          action: 'auction_ended',
          userId: dto2._id,
          refId: _bidding.objectId,
          createdBy: user._id,
          title: title2,
          message: '',
          thumbnail: dto.avatar || ''
        });
        await this.queueEventService.publish({
          eventName: EVENT.CREATED,
          channel: NOTIFICATION_CHANNEL,
          data: notification2
        });
      }
    }
  }
}