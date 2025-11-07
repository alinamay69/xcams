import { Injectable, Inject } from '@nestjs/common';
import { Model } from 'mongoose';
import { EarningModel } from 'src/modules/earning/models/earning.model';
import { PURCHASED_ITEM_SUCCESS_CHANNEL } from 'src/modules/purchased-item/constants';
import { EVENT } from '../../../kernel/constants';
import { QueueEventService, QueueEvent } from '../../../kernel';
import { PerformerMonthlyStatsModel } from '../models/index';
import { PERFORMER_MONTHLY_STATS_PROVIDER } from '../providers';
import { PerformerStatisticService } from '../services';

const UPDATE_EARNING_MONTHLY_STATS = 'UPDATE_EARNING_MONTHLY_STATS';

@Injectable()
export class UpdatePerformerEarningStatsListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(PERFORMER_MONTHLY_STATS_PROVIDER)
    private readonly PerformerMonthlyStats: Model<PerformerMonthlyStatsModel>,
    private readonly performerStatisticService: PerformerStatisticService
  ) {
    this.queueEventService.subscribe(
      PURCHASED_ITEM_SUCCESS_CHANNEL,
      UPDATE_EARNING_MONTHLY_STATS,
      this.handleEarningStats.bind(this)
    );
  }

  public async handleEarningStats(
    event: QueueEvent
  ): Promise<any> {
    if (![EVENT.CREATED].includes(event.eventName)) return null;
    const earning = event.data as EarningModel;
    
    const stats = await this.performerStatisticService.getCurrentMonthStats(earning.sellerId);

    await this.PerformerMonthlyStats.updateOne(
      { _id: stats._id },
      {
        $inc: {
          totalEarning: earning.originalPrice
        }
      }
    );

    if (earning.type === 'tip') {
      await this.PerformerMonthlyStats.updateOne(
        { _id: stats._id },
        {
          $inc: {
            totalTips: earning.originalPrice
          }
        }
      );
    }

    return null;
  }
}
