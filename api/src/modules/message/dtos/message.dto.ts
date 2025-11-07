import { ObjectId } from 'mongodb';
import { pick } from 'lodash';

export class MessageDto {
  _id: ObjectId;

  conversationId: ObjectId;

  type: string;

  fileId: ObjectId;

  text: string;

  senderId: ObjectId;

  senderSource: string;

  meta: any;

  createdAt: Date;

  updatedAt: Date;

  imageUrl?: string;

  audioUrl?: string;
  
  senderInfo?: any;

  senderRank?: any;

  constructor(data?: Partial<MessageDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'conversationId',
        'type',
        'fileId',
        'imageUrl',
        'audioUrl',
        'senderInfo',
        'text',
        'senderId',
        'meta',
        'createdAt',
        'updatedAt',
        'senderSource',
        'senderRank'
      ])
    );
  }
}
