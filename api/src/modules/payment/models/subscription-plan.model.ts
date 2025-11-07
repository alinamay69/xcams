import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class SubscriptionPlanModel extends Document {
  source: string;

  sourceId: ObjectId;

  description: string;

  amount: number;

  paymentGateway: string;

  productType: string;

  planId: string;

  productId: string;

  createdAt: Date;

  updatedAt: Date;
}
