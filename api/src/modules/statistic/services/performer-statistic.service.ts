import * as moment from 'moment';
import { Injectable, Inject } from '@nestjs/common';
import { Model } from 'mongoose';
import { ObjectId } from 'mongodb';
import { StreamModel } from 'src/modules/stream/models';
import { STREAM_MODEL_PROVIDER } from 'src/modules/stream/providers/stream.provider';
import { ModelNotFoundException } from 'src/modules/studio/exceptions/model-not-found.exception';
import { PERFORMER_MODEL_PROVIDER } from 'src/modules/performer/providers';
import { PerformerService } from 'src/modules/performer/services';
import { PERFORMER_MONTHLY_STATS_PROVIDER, PERFORMER_STATS_PROVIDER } from '../providers';
import { PerformerMonthlyStatsModel, PerformerStatsModel } from '../models';

@Injectable()
export class PerformerStatisticService {
  constructor(
    @Inject(PERFORMER_MODEL_PROVIDER)
    private readonly performerService: PerformerService,
    @Inject(PERFORMER_STATS_PROVIDER)
    private readonly performerStatsModel: Model<PerformerStatsModel>,
    @Inject(PERFORMER_MONTHLY_STATS_PROVIDER)
    private readonly performerMonthlyStats: Model<PerformerMonthlyStatsModel>,
    @Inject(STREAM_MODEL_PROVIDER)
    private readonly streamModel: Model<StreamModel>
  ) { }

  public async getCurrentMonthStats(performerId) {
    const currentMonth = 1 + moment().month();
    const currentYear = moment().year();

    let stats = await this.performerMonthlyStats.findOne({
      performerId,
      month: currentMonth,
      year: currentYear
    });

    if (!stats) {
      stats = await this.performerMonthlyStats.create({
        performerId,
        month: currentMonth,
        year: currentYear,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    return stats;
  }

  public async stats(performerId): Promise<any> {
    const performer = await this.performerService.findById(performerId);
    
    if (!performer) {
      throw new ModelNotFoundException();
    }

    const stats = await this.performerStatsModel.findOne({ performerId: new ObjectId(performer._id) })

    const streamInfo = await this.streamModel.findOne({ performerId: new ObjectId(performer._id), type: 'public'});

    return {
      stats,
      totalStreamTime: streamInfo.streamingTime,
      platformJoinDate: performer.createdAt
    };
  }

  public async getStatsForLast12Months(performerId) {
    const end = moment().endOf('month').toDate();
    const start = moment(end).add(-12, 'month').startOf('month').toDate();

    return this.performerMonthlyStats.find({
      performerId,
      createdAt: {
        $gte: start,
        $lte: end
      }
    })
    .sort({
      createdAt: 1
    });
  }
}
