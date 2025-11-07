import { Injectable, Inject } from '@nestjs/common';
import { Model, ObjectId } from 'mongoose';
import { PageableData } from 'src/kernel/common';
import { STATUS } from 'src/kernel/constants';
import { UserDto } from '../dtos';
import { UserSearchRequestPayload } from '../payloads';
import { UserModel } from '../models';
import { USER_MODEL_PROVIDER } from '../providers';

@Injectable()
export class UserSearchService {
  constructor(
    @Inject(USER_MODEL_PROVIDER)
    private readonly userModel: Model<UserModel>
  ) {}

  // TODO - should create new search service?
  public async search(
    req: UserSearchRequestPayload
  ): Promise<PageableData<UserDto>> {
    const query = {} as any;
    if (req.q) {
      const regexp = new RegExp(
        req.q.toLowerCase().replace(/[^a-zA-Z0-9]/g, ''),
        'i'
      );
      query.$or = [
        {
          name: { $regex: regexp }
        },
        {
          username: { $regex: regexp }
        },
        {
          email: { $regex: regexp }
        }
      ];
    }
    if (req.role) {
      query.roles = req.role;
    }
    if (req.excludeRole) {
      query.roles = { $nin: [req.excludeRole] };
    }
    let sort = {};
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    if (req.status) {
      if (req.status === STATUS.PENDING) {
        if (!query.$and) {
          query.$and = [];
        }
        query.$and.push({
          $or: [{ status: req.status }, { emailVerified: false }]
        });
      } else {
        query.status = req.status;
      }
    }
    const [data, total] = await Promise.all([
      this.userModel
        .find(query)
        .sort(sort)
        .limit(Number(req.limit))
        .skip(Number(req.offset)),
      this.userModel.countDocuments(query)
    ]);
    return {
      data: data.map((item) => new UserDto(item)),
      total
    };
  }

  public async refundBalanceBackToMainBalance(id: string | ObjectId, amount: number) {
    const $inc = {
      balance: amount,
      'stats.totalTokenSpent': Math.abs(-1 * amount)
    };
    await this.userModel.updateOne(
      { _id: id },
      {
        $inc
      }
    );
  }

  public async searchByKeyword(req) {
    const query = {} as any;
    if (req.q) {
      const regexp = new RegExp(
        req.q.toLowerCase().replace(/[^a-zA-Z0-9]/g, ''),
        'i'
      );
      query.$or = [
        {
          name: { $regex: regexp }
        },
        {
          username: { $regex: regexp }
        },
        {
          email: { $regex: regexp }
        }
      ];
    }
    const data = await this.userModel
    .find(query)
    .lean()

    return data;
  }
}
