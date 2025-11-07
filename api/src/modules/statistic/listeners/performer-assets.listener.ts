/* eslint-disable no-console */
import { Injectable, Inject } from '@nestjs/common';
import { QueueEventService, QueueEvent } from 'src/kernel';

import { Model } from 'mongoose';
import { EVENT } from 'src/kernel/constants';
import { PERFORMER_PHOTO_CHANNEL, PERFORMER_PRODUCT_CHANNEL, PERFORMER_VIDEO_CHANNEL } from 'src/modules/performer-assets/constants';
import { PerformerMonthlyStatsModel } from '../models';
import { PERFORMER_MONTHLY_STATS_PROVIDER } from '../providers';
import { PerformerStatisticService } from '../services';

@Injectable()
export class PerformerAssetsStatsListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(PERFORMER_MONTHLY_STATS_PROVIDER)
    private readonly PerformerMonthlyStats: Model<PerformerMonthlyStatsModel>,
    private readonly performerStatisticService: PerformerStatisticService
  ) {
    this.queueEventService.subscribe(
      PERFORMER_PHOTO_CHANNEL,
      'HANDLE_PHOTO_COUNT_FOR_PERFORMER_STAT',
      this.handlePhotoCount.bind(this)
    );

    this.queueEventService.subscribe(
      PERFORMER_VIDEO_CHANNEL,
      'HANDLE_VIDEO_COUNT_FOR_PERFORMER_STAT',
      this.handleVideoCount.bind(this)
    );

    this.queueEventService.subscribe(
      PERFORMER_PRODUCT_CHANNEL,
      'HANDLE_PRODUCT_COUNT_FOR_PERFORMER_STAT',
      this.handleProductCount.bind(this)
    );
  }

  public async handlePhotoCount(event: QueueEvent) {
    try {
      const { eventName } = event;
      const { performerId } = event.data;
      
      if (eventName !== EVENT.CREATED) return;

      const stats = await this.performerStatisticService.getCurrentMonthStats(performerId);

    await this.PerformerMonthlyStats.updateOne(
      { _id: stats._id },
      {
        $inc: {
          totalPhotos: 1
        }
      }
    );
    } catch (e) {
      // TODO - log me
      console.log(e);
    }
  }

  public async handleVideoCount(event: QueueEvent) {
    try {
      const { eventName } = event;
      const { performerId } = event.data;
      
      if (eventName !== EVENT.CREATED) return;

      const stats = await this.performerStatisticService.getCurrentMonthStats(performerId);

    await this.PerformerMonthlyStats.updateOne(
      { _id: stats._id },
      {
        $inc: {
          totalVideos: 1
        }
      }
    );
    } catch (e) {
      // TODO - log me
      console.log(e);
    }
  }

  public async handleProductCount(event: QueueEvent) {
    try {
      const { eventName } = event;
      const { performerId } = event.data;
      
      if (eventName !== EVENT.CREATED) return;

      const stats = await this.performerStatisticService.getCurrentMonthStats(performerId);

      await this.PerformerMonthlyStats.updateOne(
        { _id: stats._id },
        {
          $inc: {
            totalProducts: 1
          }
        }
    );
    } catch (e) {
      // TODO - log me
      console.log(e);
    }
  }
}
