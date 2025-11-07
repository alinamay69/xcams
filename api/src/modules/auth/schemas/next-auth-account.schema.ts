import * as mongoose from 'mongoose';

export const NextAuthAccountSchema = new mongoose.Schema({
  provider: String,
  type: String,
  providerAccountId: String,
  access_token: String,
  expires_at: Number,
  scope: String,
  token_type: String,
  id_token: String,
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  }
});
