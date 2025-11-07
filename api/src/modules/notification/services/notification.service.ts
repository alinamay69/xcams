import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {  Model } from 'mongoose';
import { ObjectId } from 'mongodb';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { merge } from 'lodash';
import { NotificationModel } from '../models/notification.model';
import { NOTIFICATION_PROVIDER } from '../providers/notification.provider';

@Injectable()
export class NotificationService {
  constructor(
    @Inject(NOTIFICATION_PROVIDER)
    private readonly notificationModel: Model<NotificationModel>
  ) {}

  public async notifyMe(userId: string | ObjectId, performerId: string) {
    const notification = await this.notificationModel.findOne({ userId, performerId: ObjectId(performerId) })
    if(!notification) {
      await this.notificationModel.create({ userId, performerId: ObjectId(performerId)})
    }
    return true;
  }

  async create(options: any) {
    const notification = await this.notificationModel.findOne({
      type: options.type,
      action: options.action,
      userId: options.userId,
      createdBy: toObjectId(options.createdBy)
    });

    if (!notification) {
      return this.notificationModel.create(options);
    }

    merge(notification, options);
    notification.updatedAt = new Date();
    notification.read = false;
    await notification.save();
    return notification;
  }

  public async unNofify(id: string) {
    const notify = await this.notificationModel.findById(id);
    if(!notify) {
      throw new NotFoundException();
    }
    await notify.remove();
    return true;
  }

  public async findOne(params) {
    return this.notificationModel.findOne(params);
  }

  public async find(params) {
    return this.notificationModel.find(params);
  }

}
