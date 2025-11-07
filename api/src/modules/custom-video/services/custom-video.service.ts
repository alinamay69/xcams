import { ForbiddenException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Model, ObjectId } from "mongoose";
import { PerformerDto } from "src/modules/performer/dtos";
import { EntityNotFoundException, QueueEvent, QueueEventService } from "src/kernel";
import { FileDto } from "src/modules/file";
import { VideoDto } from "src/modules/performer-assets/dtos";
import { FileService } from "src/modules/file/services";
import { PERFORMER_VIDEO_MODEL_PROVIDER } from "src/modules/performer-assets/providers";
import { VideoModel } from "src/modules/performer-assets/models";
import { PERFORMER_VIDEO_CHANNEL } from "src/modules/performer-assets/constants";
import { EVENT } from "src/kernel/constants";
import { VideoCreatePayload } from "src/modules/performer-assets/payloads";
import { VideoService } from "src/modules/performer-assets/services";
import { CUSTOM_VIDEO_PROVIDER } from "../providers";
import { CustomVideoModel } from "../models/custom-video.model";
import { CustomVideoPayload, CustomVideoPaySearchload } from "../payloads/custom-video.payload";
import { CustomVideoDto } from "../dtos/custom-video.dto";

@Injectable()
export class CustomVideoService {
  constructor(
    @Inject(CUSTOM_VIDEO_PROVIDER)
    private readonly customVideoModel: Model<CustomVideoModel>,
    private readonly fileService: FileService,
    @Inject(PERFORMER_VIDEO_MODEL_PROVIDER)
    private readonly videoModel: Model<VideoModel>,
    private readonly queueEventService: QueueEventService,
    private readonly videoService: VideoService
  ) { }

  async findById(id: string | ObjectId) {
    const customVideo = await this.customVideoModel.findById(id)
    return customVideo;
  }

  async userGetList(performerId) {
    const customVideos = await this.customVideoModel.find({ performerId })
    return customVideos;
  }

  public async search(
    req: CustomVideoPaySearchload
  ): Promise<any> {
    const query = {} as any;

    if (req.performerId) {
      query.performerId = req.performerId;
    }

    let sort: { createdAt?: number } = {
      createdAt: -1
    };

    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }

    const [data, total] = await Promise.all([
      this.customVideoModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(Number(req.limit))
        .skip(Number(req.offset)),
      this.customVideoModel.countDocuments(query)
    ]);


    return {
      total,
      data: data.map(d => new CustomVideoDto(d))
    };
  }

  async create(payload: CustomVideoPayload): Promise<CustomVideoModel> {
    if (!payload.performerId) {
      throw new ForbiddenException;
    }
    const customVideo = await this.customVideoModel.create(payload)
    return customVideo;
  }

  async update(payload: CustomVideoPayload, id: string, performer: PerformerDto): Promise<CustomVideoModel> {

    if (!performer) {
      throw new ForbiddenException;
    }

    const customVideo = await this.findById(id);
    if (!customVideo) {
      throw new NotFoundException;
    }

    customVideo.title = payload.title;
    customVideo.description = payload.description;
    customVideo.price = payload.price;
    customVideo.save();
    return customVideo;
  }

  public async details(
    id: string | ObjectId
  ): Promise<CustomVideoDto> {
    const customVideo = await this.customVideoModel.findById(id);
    if (!customVideo) {
      throw new EntityNotFoundException();
    }

    const dto = new CustomVideoDto(customVideo);
    return dto;
  }


  public async delete(id: string | ObjectId) {
    const customVideo = await this.customVideoModel.findById(id);
    if (!customVideo) {
      throw new EntityNotFoundException();
    }

    await customVideo.remove();
    return true;
  }

  public async uploadVideo(
    video: FileDto,
    payload: VideoCreatePayload,
    creator?: PerformerDto
  ): Promise<VideoDto> {
    let valid = true;
    if (!video) valid = false;

    if (video && !video.mimeType.toLowerCase().includes('video') && (video.name.split('.').pop() || '').toLocaleLowerCase() !== 'mkv') {
      await this.fileService.remove(video._id);
    }


    if (!valid) {
      throw new Error('Invalid file format');
    }

    const username = creator?.username || '';
    const watermark = await this.videoService.getWatermarkOptions(username);

    // TODO - check performer and other info?
    // eslint-disable-next-line new-cap
    const model = new this.videoModel(payload);
    model.fileId = video._id;
    model.processing = true;
    creator && model.set('createdBy', creator._id);
    creator && model.set('updatedBy', creator._id);
    model.createdAt = new Date();
    model.updatedAt = new Date();
    await model.save();


    model.fileId
      && (await this.fileService.addRef(model.fileId, {
        itemType: 'performer-custom-video',
        itemId: model._id
      }));

    await this.queueEventService.publish(
      new QueueEvent({
        channel: PERFORMER_VIDEO_CHANNEL,
        eventName: EVENT.CREATED,
        data: new VideoDto(model)
      })
    );

    await this.fileService.queueProcessVideo(model.fileId, {
      publishChannel: PERFORMER_VIDEO_CHANNEL,
      meta: {
        videoId: model._id,
        type: 'custom_video'
      },
      watermark
    });
    return new VideoDto(model);
  }
}

