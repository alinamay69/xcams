import { Inject, Injectable } from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { FilterQuery, Model } from 'mongoose';
import { EntityNotFoundException } from 'src/kernel';
import { SubAdminPrivilege } from '../models';
import { UserService } from './user.service';
import { GrantPrivilegePayload, SearchPrivilegePayload, SubAdminAuthCreatePayload, SubAdminAuthUpdatePayload } from '../payloads';
import { ROLE_SUB_ADMIN } from '../constants';
import { SUB_ADMIN_PRIVILEGE_PROVIDER } from '../providers';

@Injectable()
export class SubAdminService {
  constructor(
    @Inject(SUB_ADMIN_PRIVILEGE_PROVIDER)
    private readonly subAdminPrivilegeModel: Model<SubAdminPrivilege>,
    private readonly userService: UserService
  ) {}

  public async create(data: SubAdminAuthCreatePayload): Promise<any> {
    const user = await this.userService.create({
      ...data
    } as any, {
      roles: [ROLE_SUB_ADMIN],
      verifiedEmail: true
    });

    return user.toObject();
  }

  public async updateProfle(userId: string | ObjectId, payload: SubAdminAuthUpdatePayload): Promise<any> {
    const user = await this.userService.findById(userId);
    if (!user) throw new EntityNotFoundException();
    await this.userService.adminUpdate(userId, { ...payload } as any);
  }

  public async grant(userId: string | ObjectId, payload: GrantPrivilegePayload) {
    const { privilege } = payload;

    const data = await this.subAdminPrivilegeModel.findOne({
      userId,
      privilege
    });

    if (!data) {
      await this.subAdminPrivilegeModel.create({ 
        userId, 
        privilege,
        updatedAt: new Date(),
        createdAt: new Date() 
      });
    }

    return true;
  }

  public async remove(id: string | ObjectId) {
    const data = await this.subAdminPrivilegeModel.findById(id);

    if (!data) throw new EntityNotFoundException();

    await data.remove();

    return true;
  }

  public async findById(id: string | ObjectId) {
    const data = await this.userService.findById(id);
    
    return data;
  }

  public async search(
    payload: SearchPrivilegePayload
  ) {
    const query = {} as any;

    if (payload.userId) {
      query.userId = payload.userId;
    }

    const [data, total] = await Promise.all([
      this.subAdminPrivilegeModel
        .find(query)
        .limit(+payload.limit)
        .skip(Number(+payload.offset))
        .lean(),
      this.subAdminPrivilegeModel.countDocuments(query)
    ]);

    return {
      data,
      total
    };
  }

  public async myList(
    userId: String | ObjectId,
    payload: SearchPrivilegePayload
  ) {
    const query: FilterQuery<SubAdminPrivilege> = {
      userId
    };

    const [data, total] = await Promise.all([
      this.subAdminPrivilegeModel
        .find(query)
        .limit(+payload.limit)
        .skip(+payload.offset)
        .lean(),
      this.subAdminPrivilegeModel.countDocuments(query)
    ]);

    return {
      data,
      total
    };
  }
}