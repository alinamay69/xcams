import { Schema } from "mongoose";

export const ChannelSchema = new Schema({
  channelName: String,
  chatId: String,
  performerId: Schema.Types.ObjectId,
  status: String
})