import * as mongoose from 'mongoose';

export const twoFactorAuthenticationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Types.ObjectId,
      index: true
    },
    token: String,
    verified: Boolean
  }
);
