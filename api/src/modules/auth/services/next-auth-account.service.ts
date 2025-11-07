import { Inject, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { NEXT_AUTH_ACCOUNT_MODEL_PROVIDER } from '../providers/auth.provider';
import { NextAuthAccountModel } from '../models';

@Injectable()
export class NextAuthAccountService {
  constructor(
    @Inject(NEXT_AUTH_ACCOUNT_MODEL_PROVIDER)
    private readonly accountModel: Model<NextAuthAccountModel>
  ) {}

  public findByQuery(filter) {
    return this.accountModel.findOne(filter);
  }
}
