import { ForbiddenException, HttpException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Model } from "mongoose";
import { UserService } from "src/modules/user/services";
import { UserDto } from "src/modules/user/dtos";
import { PerformerDto } from "src/modules/performer/dtos";
import { PurchaseItemService } from "src/modules/purchased-item/services";
import { FileService } from "src/modules/file/services";
import { PerformerService } from "src/modules/performer/services";
import { USER_CUSTOM_VIDEO_REQUEST_PROVIDER } from "../providers";
import { UserVideoCustomRequestModel } from "../models/user-custom-video-request.model";
import { UserCustomVideoRequestPayload, UserCustomVideoRequestSearchPayload } from "../payloads/custom-video.payload";
import { CustomVideoService } from "./custom-video.service";
import { CustomVideoDto } from "../dtos/custom-video.dto";

@Injectable()
export class UserCustomVideoRequestService {
  constructor(
    @Inject(USER_CUSTOM_VIDEO_REQUEST_PROVIDER)
    private readonly userCustomVideoRequestModel: Model<UserVideoCustomRequestModel>,
    private readonly userService: UserService,
    private readonly customVideoService: CustomVideoService,
    private readonly purchaseItemService: PurchaseItemService,
    private readonly fileService: FileService,
    private readonly performerService: PerformerService
  ) {}

  async create(payload: UserCustomVideoRequestPayload): Promise<UserVideoCustomRequestModel> {
    if (!payload.userId) {
      throw new ForbiddenException;
    }
    const userCustomVideoRequest = await this.userCustomVideoRequestModel.create(payload)
    return userCustomVideoRequest;
  }

  public async getList(
    req: UserCustomVideoRequestSearchPayload
  ): Promise<any> {
    const query = {} as any;

    if (req.performerId) {
      query.performerId = req.performerId;
    }

    if(req.status) {
      query.status = req.status;
    }

    let sort: { createdAt?: number } = {
      createdAt: -1
    };

    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }

    const [datas, total] = await Promise.all([
      this.userCustomVideoRequestModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(Number(req.limit))
        .skip(Number(req.offset)),
      this.userCustomVideoRequestModel.countDocuments(query)
    ]);

    const requestCustomVideoList = [];

    // eslint-disable-next-line no-restricted-syntax
    for (const data of datas) {
      // eslint-disable-next-line no-await-in-loop
      const user = await this.userService.findById(data.userId)
      // eslint-disable-next-line no-await-in-loop
      const customVideo = await this.customVideoService.findById(data.customVideoId);
      requestCustomVideoList.push({
        ...data,
        userInfo: user ? new UserDto(user).toResponse(true) : null,
        customVideoInfo: customVideo ? new CustomVideoDto(customVideo) : null
      })
    }
  
    return {
      total,
      data: requestCustomVideoList
    };
  }

  public async userGetList(
    req: UserCustomVideoRequestSearchPayload
  ): Promise<any> {
    const query = {} as any;

    if (req.performerId) {
      query.performerId = req.performerId;
    }

    if(req.userId) {
      query.userId = req.userId;
    }

    if(req.status) {
      query.status = req.status;
    }

    let sort: { createdAt?: number } = {
      createdAt: -1
    };

    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }

    const [datas, total] = await Promise.all([
      this.userCustomVideoRequestModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(Number(req.limit))
        .skip(Number(req.offset)),
      this.userCustomVideoRequestModel.countDocuments(query)
    ]);

    const requestCustomVideoList = [];

    // eslint-disable-next-line no-restricted-syntax
    for (const data of datas) {
      // eslint-disable-next-line no-await-in-loop
      const performer = await this.performerService.findById(data.performerId)
      // eslint-disable-next-line no-await-in-loop
      const customVideo = await this.customVideoService.findById(data.customVideoId);
      requestCustomVideoList.push({
        ...data,
        performerInfo: performer ? new PerformerDto(performer).toResponse(true) : null,
        customVideoInfo: customVideo ? new CustomVideoDto(customVideo) : null
      })
    }
  
    return {
      total,
      data: requestCustomVideoList
    };
  }

  async rejectRequest(payload: UserCustomVideoRequestPayload, id: string, performer: PerformerDto): Promise<UserVideoCustomRequestModel> {

    if (!performer) {
      throw new ForbiddenException;
    }

    const customVideoRequest = await this.userCustomVideoRequestModel.findById(id);
    if (!customVideoRequest) {
      throw new NotFoundException;
    }

    customVideoRequest.status = payload.status;
    customVideoRequest.save();
    return customVideoRequest;
  }

  async approveRequest(payload: UserCustomVideoRequestPayload, id: string, performer: PerformerDto): Promise<boolean> {

    if (!performer) {
      throw new ForbiddenException;
    }

    const customVideoRequest = await this.userCustomVideoRequestModel.findById(id);
    if (!customVideoRequest) {
      throw new NotFoundException;
    }

    customVideoRequest.status = payload.status;
    customVideoRequest.fileId = payload.fileId as any;
    customVideoRequest.save();
    const userData = await this.userService.findById(payload.userId);
    if(!userData) return false;
    const customVideoData = await this.customVideoService.findById(customVideoRequest.customVideoId);
    const user = new UserDto(userData);
    if(user.balance < customVideoData.price) {
      throw new HttpException('User not enough balance!', 400);
    }
    const videoFile = await this.fileService.findById(payload.fileId);

    await this.purchaseItemService.purchaseCustomVideo(videoFile.refItems[0].itemId, user);
    return true;
  }
}