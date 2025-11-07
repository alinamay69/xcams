import { Document } from "mongoose";
import { ObjectId } from 'mongodb';

export class NextAuthAccountModel extends Document {
  provider: string;

  type: string;

  providerAccountId: string;

  access_token: string;

  expires_at: number;

  scope: string;

  token_type: string;

  id_token: string;

  userId: ObjectId;
}