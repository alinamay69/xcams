/* eslint-disable camelcase */
import { Document, ObjectId } from 'mongoose';

export class ChannelModel extends Document {
  channelName: string;

  chatId: string;

  status: string;

  performerId: ObjectId | string;

  botToken: string;
}
