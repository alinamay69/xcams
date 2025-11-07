import { Inject, Injectable } from "@nestjs/common";
import { QueueEvent, QueueEventService } from "src/kernel";
import { EVENT } from "src/kernel/constants";
import { PAYMENT_STATUS } from "src/modules/payment/constants";
import { PURCHASED_ITEM_SUCCESS_CHANNEL, PURCHASE_ITEM_TYPE } from "src/modules/purchased-item/constants";
import { PurchasedItemDto } from "src/modules/purchased-item/dtos";
import { Model } from "mongoose";
import { toObjectId } from "src/kernel/helpers/string.helper";
import { PERFORMER_STATS_PROVIDER } from "../providers";
import { PerformerStatsModel } from "../models";

@Injectable()
export class PerformerPurchasedItemStatsListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(PERFORMER_STATS_PROVIDER)
    private readonly PerformerStats: Model<PerformerStatsModel>
  ) {
    this.queueEventService.subscribe(
      PURCHASED_ITEM_SUCCESS_CHANNEL,
      'HANDLE_PERFORMER_PURCHASE_ITEM_STATS',
      this.handler.bind(this)
    );
  }

  async handler(event: QueueEvent) {
    const { eventName } = event;
    const transaction: PurchasedItemDto = event.data;
    
    const { status, type } = transaction;
    const performerId = transaction.sellerId;

    if (eventName !== EVENT.CREATED) return;
    if (status !== PAYMENT_STATUS.SUCCESS) return;

    switch(type) {
      case PURCHASE_ITEM_TYPE.PRODUCT: {     
        await this.PerformerStats.updateOne(
          { performerId: toObjectId(performerId) },
          {
            $inc: {
              totalProductsSold: 1,
              totalNumberOfItemsSold: 1
            }
          },
          {
            upsert: true
          }
        )
        break;
      }
      case PURCHASE_ITEM_TYPE.SALE_VIDEO:  {
        await this.PerformerStats.updateOne(
          { performerId: toObjectId(performerId) },
          {
            $inc: {
              totalPPVVideoSold: 1,
              totalNumberOfItemsSold: 1
            }
          },
          {
            upsert: true
          }
        )
        break;
      }
      case PURCHASE_ITEM_TYPE.PHOTO:  {     
        await this.PerformerStats.updateOne(
          { performerId: toObjectId(performerId) },
          {
            $inc: {
              totalPPVGallerySold: 1,
              totalNumberOfItemsSold: 1
            }
          },
          {
            upsert: true
          }
        )
        break;
      }
      default: break;
    }
  }
}