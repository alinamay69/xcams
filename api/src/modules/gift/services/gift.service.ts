import { Injectable, Inject, NotFoundException, forwardRef } from '@nestjs/common';
import { Model, ObjectId } from 'mongoose';
import { PerformerDto } from 'src/modules/performer/dtos';
import { UserDto } from 'src/modules/user/dtos';
import { UserService } from 'src/modules/user/services';
import { PageableData } from 'src/kernel';
import { PerformerService } from 'src/modules/performer/services';
import { FileService } from 'src/modules/file/services';
import { FILE_MODEL_PROVIDER } from 'src/modules/file/providers';
import { FileModel } from 'src/modules/file/models';
import { GiftCreatePayload } from '../payloads/gift-create.payload';
import { GIFT_MODEL_PROVIDER } from '../providers';
import { GiftModel } from '../models';
import { GiftDto } from '../dtos';

@Injectable()
export class GiftService {
  constructor(
    @Inject(GIFT_MODEL_PROVIDER)
    private readonly giftModel: Model<GiftModel>,
    private readonly userService: UserService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(FILE_MODEL_PROVIDER)
    private readonly fileModel: Model<FileModel>,
    private readonly fileService: FileService
  ) {}

  public findById(id) {
    return this.giftModel.findById(id);
  }

  public async getGifts(performer: PerformerDto): Promise<PageableData<GiftDto>> {
    const [gifts, total] = await Promise.all([
      this.giftModel.find({ performerId: performer._id }),
      this.giftModel.countDocuments({ performerId: performer._id })
    ])

    if (!gifts) {
      throw new NotFoundException();
    }

    return {
      data: gifts.map((gift) => new GiftDto(gift)),
      total
    };
  }

  public async createGift(payload: Partial<GiftCreatePayload>, performer: PerformerDto): Promise<GiftDto> {
    const gift = await this.giftModel.create({
      performerId: performer._id,
      giftImageUrl: payload.giftImageUrl,
      giftImageId: payload.giftImageId,
      name: payload.name,
      price: payload.price
    });

    return gift;
  }

  public async deleteById(giftId: ObjectId, performer: PerformerDto): Promise<any> {
    const gift = await this.giftModel.findOne({ _id: giftId, performerId: performer._id });
    if (!gift) {
      throw new NotFoundException();
    }

    await this.giftModel.deleteOne({ _id: giftId });

    return true;
  }

  public async sendGift(giftId: ObjectId, sender: UserDto): Promise<GiftDto> {
    const gift = await this.giftModel.findById(giftId);

    if (!gift) {
      throw new NotFoundException();
    }

    const user = await this.userService.findById(sender._id);

    if (!user) {
      throw new NotFoundException();
    }

    return gift;
  }

  // Service for user
  public async userGetGifts(performerId: ObjectId): Promise<PageableData<GiftDto>> {
    const performer = await this.performerService.findById(performerId);

    if (!performer) {
      throw new NotFoundException();
    }

    const [gifts, total] = await Promise.all([
      this.giftModel.find({ performerId: performer._id }),
      this.giftModel.countDocuments({ performerId: performer._id })
    ]);

    return {
      data: gifts.map((gift) => new GiftDto(gift)),
      total
    };
  }

  public async deleteByIdInArchive(giftId: ObjectId): Promise<any> {
    const gift = await this.fileService.findById(giftId);

    if (!gift) {
      throw new NotFoundException();
    }

    await this.fileModel.deleteOne({ _id: giftId, type: 'performer-gift' })

    return true;
  }
}
