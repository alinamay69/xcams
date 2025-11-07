import { HttpException } from '@nestjs/common';

export class StreamPublishingException extends HttpException {
  constructor() {
    super('STREAM_PUBLISHING', 400);
  }
}
