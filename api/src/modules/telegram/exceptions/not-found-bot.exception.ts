import { HttpException } from '@nestjs/common';

export class BotNotFoundException extends HttpException {
  constructor() {
    super('Not found bot!', 404);
  }
}
