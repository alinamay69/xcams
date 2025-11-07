/* eslint-disable camelcase */
import {
  Injectable,
  Inject
} from '@nestjs/common';
import { Model } from 'mongoose';
import * as moment from 'moment';
import { AgendaService } from 'src/kernel';
import {
  PAYMENT_STATUS
} from '../constants';
import { PaymentTransactionModel } from '../models';
import { PAYMENT_TRANSACTION_MODEL_PROVIDER } from '../providers';
import { PaymentService } from '../services';

@Injectable()
export class PaypalTransactionUpdateJob {
  constructor(
    @Inject(PAYMENT_TRANSACTION_MODEL_PROVIDER)
    // eslint-disable-next-line no-shadow
    private readonly PaymentTransactionModel: Model<PaymentTransactionModel>,
    private readonly paymentService: PaymentService,
    private readonly agendaService: AgendaService
  ) {
    this.defineJob();
  }

  private async defineJob() {
    const collection = (this.agendaService as any)._collection;
    await collection.deleteMany({
      name: {
        $in: [
          'updatePaypalTransactionJob'
        ]
      }
    });

    this.agendaService.define('updatePaypalTransactionJob', this.updatePaypalTransactionJob.bind(this));
    this.agendaService.schedule('1 minute from now', 'updatePaypalTransactionJob', {});
  }

  public async updatePaypalTransactionJob(job) {
    try {
      let doCheck = true;
      let offset = 0;
      const limit = 10;
      do {
        // eslint-disable-next-line no-await-in-loop
        const results = await this.PaymentTransactionModel.find({
          paymentGateway: 'paypal',
          status: PAYMENT_STATUS.PENDING,
          createdAt: {
            $gte: moment().add(-1, 'day').toDate()
          }
        }).limit(limit).skip(offset * limit);
        offset += limit;
        if (results.length < limit) doCheck = false;

        // eslint-disable-next-line no-restricted-syntax
        for (const transaction of results) {
          // eslint-disable-next-line no-await-in-loop
          await this.paymentService.updatePaypalTransaction(transaction.paymentToken);
        }
      } while (doCheck)

    // eslint-disable-next-line no-empty
    } catch (e) {}
    finally {
      job.remove();
      this.agendaService.schedule('30 minutes from now', 'updatePaypalTransactionJob', {});
    }
  }
}
