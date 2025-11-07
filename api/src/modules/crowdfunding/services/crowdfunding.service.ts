import { PerformerDto } from "src/modules/performer/dtos";
import { Inject, Injectable } from "@nestjs/common";
import { Model, ObjectId } from "mongoose";
import { PerformerService } from "src/modules/performer/services";
import { EntityNotFoundException, ForbiddenException, PageableData } from "src/kernel";
import { CrowdfundingSearchPayload, CrowdfundingUpdatePayload } from "../payloads";
import { CROWDFUNDING_MODEL_PROVIDER } from "../providers";
import { CrouwdfundingModel } from "../models";
import { CrowdfundingDto } from "../dtos/crowdfunding.dto";

@Injectable()
export class CrowdfundingService {
  constructor(
    @Inject(CROWDFUNDING_MODEL_PROVIDER)
    private readonly crouwdfundingModel: Model<CrouwdfundingModel>,
    private readonly performerService: PerformerService
  ) {}

  public async createCrowdfunding(payload: CrowdfundingDto, user: PerformerDto): Promise<CrowdfundingDto> {
    const performer = await this.performerService.findById(user._id);

    if (!performer) {
      throw new ForbiddenException();
    }

    const { title, descriptions, token } = payload;

    if (!payload.title || !payload.descriptions || !payload.token) {
      throw new ForbiddenException();
    }

    const post = await this.crouwdfundingModel.create({
      title,
      descriptions,
      token,
      performerId: performer._id
    });

    return new CrowdfundingDto(post)
  }

  public async listCrowdfunding(req: CrowdfundingSearchPayload): Promise<PageableData<CrouwdfundingModel>> {
    const query = {} as any;

    if (req.performerId) query.performerId = req.performerId;

    const sort = {
      [req.sortBy || 'updatedAt']: req.sort
    };

    const [data, total] = await Promise.all([
      this.crouwdfundingModel
        .find(query)
        .sort(sort)
        .limit(Number(req.limit))
        .skip(Number(req.offset)),
      this.crouwdfundingModel.countDocuments(query)
    ])

    return {
      data,
      total
    };
  }

  public async getById(id, user: PerformerDto): Promise<CrowdfundingDto> {
    const crowdfunding = await this.crouwdfundingModel.findOne({ _id: id });

    if (!crowdfunding) {
      throw new EntityNotFoundException()
    }

    if (crowdfunding.performerId?.toString() !== user._id?.toString()) {
      throw new ForbiddenException()
    }

    return new CrowdfundingDto(crowdfunding);
  }

  public async updateById(id: ObjectId, payload: CrowdfundingUpdatePayload): Promise<any> {
    const crowdfunding = await this.crouwdfundingModel.findOne({ _id: id });

    if (!crowdfunding) {
      throw new EntityNotFoundException()
    };

    await this.crouwdfundingModel.updateOne(
      { _id: crowdfunding._id },
      {
        $set: {
          ...payload
        }
      }
    );

    return { success: true };
  }

  public async deleteById(id, user: PerformerDto): Promise<any> {
    const crowdfunding = await this.crouwdfundingModel.findOne({ _id: id });

    if (!crowdfunding) {
      throw new EntityNotFoundException()
    }

    const performer = await this.performerService.findById(user._id);
    
    if (!performer) {
      throw new EntityNotFoundException()
    }

    if (crowdfunding.performerId?.toString() === performer._id?.toString()) {
      await this.crouwdfundingModel.deleteOne({ _id: crowdfunding._id })
    }

    return { success: true };
  }

  public async userGetCrowdfunding(req: CrowdfundingSearchPayload): Promise<PageableData<CrouwdfundingModel>> {
    if (!req.performerId) {
      throw new ForbiddenException();
    };

    const query = {} as any;
    query.performerId = req.performerId;
  
    const sort = {
      [req.sortBy || 'updatedAt']: req.sort
    };

    const [data, total] = await Promise.all([
      this.crouwdfundingModel
        .find(query)
        .sort(sort)
        .limit(Number(req.limit))
        .skip(Number(req.offset)),
      this.crouwdfundingModel.countDocuments(query)
    ])

    return {
      data,
      total
    };
  }
}