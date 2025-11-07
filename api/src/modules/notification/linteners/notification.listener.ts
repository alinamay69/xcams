/* eslint-disable no-restricted-syntax */
/* eslint-disable no-undef */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-shadow */
import { Inject, Injectable } from '@nestjs/common';
import {
  QueueEventService,
  QueueEvent
} from 'src/kernel';
import { MailerService } from 'src/modules/mailer';
import { UserService } from 'src/modules/user/services';
import { Model } from 'mongoose';
import { NOTIFICATION_PROVIDER } from '../providers/notification.provider';
import { NotificationModel } from '../models/notification.model';

const NOTIFY_USER_MODEL_STREAMING = "NOTIFY_USER_MODEL_STREAMING";
const NOTIFICATION_CHANNEL = "NOTIFICATION_CHANNEL";

@Injectable()
export class NotificationListener {
  constructor(
    @Inject(NOTIFICATION_PROVIDER)
    private readonly notificationModel: Model<NotificationModel>,
    private readonly queueEventService: QueueEventService,
    private readonly mailService: MailerService,
    private readonly userService: UserService
  ) {
    this.queueEventService.subscribe(
      NOTIFICATION_CHANNEL,
      NOTIFY_USER_MODEL_STREAMING,
      this.handleListenNotify.bind(this)
    );
  }

  public async handleListenNotify(event: QueueEvent) {

    const { performer } = event.data;

    const notifications = await this.notificationModel.find({ performerId: performer._id });

    for (const notify of notifications) {
      const user = await this.userService.findById(notify.userId);
      await this.mailService.send({
        subject: 'Model streaming',
        to: user.email,
        data: {
          username: user.username,
          modelName: performer.username
        },
        template: 'favorite-model-streaming'
      });
    }
  }
}
