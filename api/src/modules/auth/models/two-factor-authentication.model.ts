import { ObjectId } from 'mongodb';
import { Document } from 'mongoose';

export class TwoFactorAuthenticationModel extends Document {
  userId: ObjectId;

  token: string;

  verified: boolean;
}
