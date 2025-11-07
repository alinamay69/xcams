import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { ObjectId } from 'mongodb';
import { merge } from 'lodash';
import { PageableData } from 'src/kernel';
import { MENU_PROVIDER } from '../providers';
import { MenuModel } from '../models';
import { MenuDto } from '../dtos';
import { MenuCreatePayload, MenuSearchRequestPayload, MenuUpdatePayload } from '../payloads';

@Injectable()
export class MenuService {
  constructor(
    @Inject(MENU_PROVIDER)
    private readonly Menu: Model<MenuModel>
  ) {}

  public async checkOrdering(ordering: number, id?: string | ObjectId) {
    const query = { ordering } as any;
    if (id) {
      query._id = { $ne: id };
    }
    const count = await this.Menu.countDocuments(query);
    if (!count) {
      return ordering;
    }
    return this.checkOrdering(ordering + 1, id);
  }

  public async findById(id: string | ObjectId): Promise<MenuModel> {
    const query = { _id: id };
    const menu = await this.Menu.findOne(query);
    if (!menu) return null;
    return menu;
  }

  public async create(payload: MenuCreatePayload): Promise<MenuDto> {
    const data = {
      ...payload,
      updatedAt: new Date(),
      createdAt: new Date()
    };
    data.ordering = await this.checkOrdering(payload.ordering || 0);
    const menu = await this.Menu.create(data);
    return new MenuDto(menu);
  }

  public async update(
    id: string | ObjectId,
    payload: MenuUpdatePayload
  ): Promise<MenuDto> {
    const menu = await this.findById(id);
    if (!menu) {
      throw new NotFoundException();
    }

    const data = {
      ...payload,
      updatedAt: new Date()
    } as any;
    data.ordering = await this.checkOrdering(payload.ordering || 0, menu._id);
    merge(menu, data);
    const result = await menu.save();
    return new MenuDto(result);
  }

  public async delete(id: string | ObjectId | MenuModel): Promise<boolean> {
    const menu = id instanceof MenuModel ? id : await this.findById(id);
    if (!menu) {
      throw new NotFoundException('Menu not found');
    }
    await this.Menu.deleteOne({ _id: id });
    return true;
  }

  public async search(
    req: MenuSearchRequestPayload
  ): Promise<PageableData<MenuDto>> {
    const query = {} as any;
    if (req.q) {
      query.$or = [
        {
          title: { $regex: req.q }
        }
      ];
    }
    if (req.section) {
      query.section = req.section;
    }
    let sort = {};
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.Menu
        .find(query)
        .lean()
        .sort(sort)
        .limit(Number(req.limit))
        .skip(Number(req.offset)),
      this.Menu.countDocuments(query)
    ]);

    return {
      data: data.map((item) => new MenuDto(item)), // TODO - define mdoel
      total
    };
  }

  public async getAllActiveMenus(section = null): Promise<Partial<MenuDto>[]> {
    const query = {
      // public: true
    } as any;
    if (section) query.section = section;
    const data = await this.Menu
      .find(query)
      .lean()
      .sort({
        ordering: 1
      });

    return data.map((item) => new MenuDto(item).toUserResponse());
  }

  public async getPublicMenus() {
    return this.Menu.find({}).sort({ ordering: 1, createdAt: -1 });
  }
}
