import { HttpException } from '@nestjs/common';

export class ChannelNotFoundException extends HttpException {
  constructor() {
    super('Channel not found!', 404);
  }
}
