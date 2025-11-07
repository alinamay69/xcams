/* eslint-disable camelcase */
import { pick } from 'lodash';
import { ObjectId } from 'mongodb';


export interface IChannelTelegram {
  _id: ObjectId;
  channelName: string;
  status: string;
  chatId: string;
  performerId: ObjectId;
  botToken: string;
  updatedAt: Date;
  createdAt: Date;
}


export class ChannelTelegramDto {
  _id: ObjectId;

  channelName: string;

  chatId: string;

  status: string;

  performerId: ObjectId;

  botToken: string;

  updatedAt: Date;

  createdAt: Date;

  constructor(data: Partial<IChannelTelegram>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'channelName',
        'chatId',
        'status',
        'performerId',
        'botToken',
        'updatedAt',
        'createdAt'
      ])
    );
  }

  toResponse() {
    return {
      _id: this._id,
      channelName: this.channelName,
      chatId: this.chatId,
      status: this.status,
      performerId: this.performerId,
      botToken: this.botToken,
      updatedAt: this.updatedAt,
      createdAt: this.createdAt
    };
  }
}
