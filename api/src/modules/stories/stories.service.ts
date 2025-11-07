import {
  BadRequestException, Inject, Injectable, forwardRef
} from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { merge } from 'lodash';
import * as moment from 'moment';
import { ObjectId } from 'mongodb';
import { FilterQuery, Model } from 'mongoose';
import {
  EntityNotFoundException,
  ForbiddenException,
  PageableData,
  QueueEventService
} from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { isObjectId } from 'src/kernel/helpers/string.helper';
import { FileDto } from '../file';
import { FileService } from '../file/services';
import { PerformerDto } from '../performer/dtos';
import { PerformerService } from '../performer/services';
import { STORIES_MODEL_PROVIDER, StoriesType } from './constants';
import { Stories } from './stories.dto';
import { StoriesModel } from './stories.model';
import {
  AdvancedStoriesSearchPayload,
  StoriesCreatePayload,
  StoriesSearchPayload,
  StoriesUpdatePayload
} from './stories.payload';

@Injectable()
export class StoriesService {
  constructor(
    @Inject(STORIES_MODEL_PROVIDER)
    private readonly storiesModel: Model<StoriesModel>,
    private readonly fileService: FileService,
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService
  ) {}

  public find(filter: any) {
    return this.storiesModel
      .find(filter);
  }

  public async create(
    file: FileDto,
    payload: StoriesCreatePayload,
    performerId: ObjectId
  ) {
    if (!file) throw new BadRequestException('File not  founnd');

    const story = await this.storiesModel.create({
      title: payload.title,
      description: payload.description,
      performerId,
      type:
        file.mimeType.indexOf('image') > -1
          ? StoriesType.IMAGE
          : StoriesType.VIDEO,
      fileId: file._id,
      expiredAt: moment()
        .add('hour', 24)
        .toDate()
    } as any);

    await this.fileService.addRef(file._id, {
      itemId: story._id,
      itemType: 'stories'
    });

    await this.queueEventService.publish({
      eventName: EVENT.CREATED,
      data: {
        performerId,
        expiredAt: story.expiredAt
      },
      channel: 'STORIES_CHANNEL'
    });

    return plainToClass(Stories, {
      ...story.toObject(),
      filePath: file.getUrl()
    });
  }

  public async update(
    id: string | ObjectId,
    payload: StoriesUpdatePayload,
    performerId: ObjectId
  ) {
    const story = await this.storiesModel.findById(id);
    if (!story) throw new EntityNotFoundException();

    if (!story.performerId.equals(performerId)) throw new ForbiddenException();

    merge(story, payload);
    await story.save();
    return plainToClass(Stories, story.toObject());
  }

  public async delete(id: string | ObjectId, performerId: ObjectId) {
    const story = await this.storiesModel.findById(id);
    if (!story) throw new EntityNotFoundException();

    if (!story.performerId.equals(performerId)) throw new ForbiddenException();

    await story.remove();

    const stories = await this.storiesModel
      .find({
        performerId,
        expiredAt: { $gt: new Date() }
      })
      .sort({
        expiredAt: -1
      });
    await this.queueEventService.publish({
      eventName: EVENT.DELETED,
      data: {
        performerId,
        expiredAt: stories.length ? stories[0].expiredAt : new Date()
      },
      channel: 'STORIES_CHANNEL'
    });
    return true;
  }

  public async search(
    payload: AdvancedStoriesSearchPayload
  ): Promise<PageableData<Stories>> {
    const query: FilterQuery<StoriesModel> = {
      expiredAt: { $gt: new Date() }
    };
    const sort = {
      expiredAt: -1
    };
    if (isObjectId(payload.performerId)) {
      query.performerId = payload.performerId;
    }

    const [data, total] = await Promise.all([
      this.storiesModel
        .find(query)
        .sort(sort)
        .limit(+payload.limit)
        .skip(+payload.offset)
        .lean(),
      this.storiesModel.countDocuments(query)
    ]);

    const files = await this.fileService.findByIds(data.map((d) => d.fileId));
    const performers = await this.performerService.findByIds(data.map((d) => d.performerId));
    return {
      total,
      data: data.map((story) => {
        const file = files.find((f) => story.fileId.equals(f._id));
        const performer = performers.find((f) => story.performerId.equals(f._id));
        return plainToClass(Stories, {
          ...story,
          filePath: file && file.getUrl(),
          performer: new PerformerDto(performer).toSearchResponse()
        });
      })
    };
  }

  public async myList(req: StoriesSearchPayload, performerId: ObjectId) {
    const query: FilterQuery<StoriesModel> = {
      performerId
    };
    let sort: { createdAt?: number } = {
      createdAt: -1
    };

    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.storiesModel
        .find(query)
        .sort(sort)
        .limit(+req.limit)
        .skip(+req.offset)
        .lean(),
      this.storiesModel.countDocuments(query)
    ]);

    const files = await this.fileService.findByIds(data.map((d) => d.fileId));
    return {
      total,
      data: data.map((story) => {
        const file = files.find((f) => story.fileId.equals(f._id));
        return plainToClass(Stories, {
          ...story,
          filePath: file && file.getUrl()
        });
      })
    };
  }

  public async view(id: string | ObjectId, performerId: ObjectId) {
    const story = await this.storiesModel.findById(id);
    if (!story) throw new EntityNotFoundException();

    if (!story.performerId.equals(performerId)) throw new ForbiddenException();

    const file = await this.fileService.findById(story.fileId);
    return plainToClass(Stories, {
      ...story.toObject(),
      filePath: file && file.getUrl()
    });
  }

  public async getPerformerHasNewStory() {
    const query: FilterQuery<StoriesModel> = {
      expiredAt: { $gt: new Date() }
    };

    const pipeline = [
      {
        $match: query
      },
      {
        $group: {
          _id: '$performerId'
        }
      }
    ];

    const result = await this.storiesModel.aggregate(pipeline);

    const performIds = result.map((d) => d._id);
    const performers = await this.performerService.findByIds(performIds);

    return performers.map((performer) => new PerformerDto(performer).toResponse());
  }

  public async increaseView(id: string | ObjectId) {
    return this.storiesModel.updateOne(
      { _id: id },
      {
        $inc: { 'stats.views': 1 }
      },
      { new: true }
    );
  }
}
