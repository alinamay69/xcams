import { ObjectId } from 'mongodb';
import { Document } from 'mongoose';

export class SnapchatSubscription extends Document {
  subscriptionType?: string;

  userId: ObjectId;

  performerId: ObjectId;

  subscriptionId: string;

  transactionId: ObjectId;

  paymentGateway: string;

  status: string;

  meta: any;

  startRecurringDate: Date;

  nextRecurringDate: Date;

  createdAt: Date;

  updatedAt: Date;

  expiredAt: Date;
}
