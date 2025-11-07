/* eslint-disable no-param-reassign */
import { Injectable, Inject, forwardRef, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { PageableData, QueueEventService, QueueEvent } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { ObjectId } from 'mongodb';
import { FileService } from 'src/modules/file/services';
import { ConversationService, MessageService } from 'src/modules/message/services';
import { MESSAGE_TYPE } from 'src/modules/message/constants';
import { SocketUserService } from 'src/modules/socket/services/socket-user.service';
import { ReactionModel } from '../models/reaction.model';
import { REACT_MODEL_PROVIDER } from '../providers/reaction.provider';
import {
  ReactionCreatePayload, ReactionSearchRequestPayload
} from '../payloads';
import { UserDto } from '../../user/dtos';
import { ReactionDto } from '../dtos/reaction.dto';
import { UserService } from '../../user/services';
import { PerformerService } from '../../performer/services';
import { REACTION_CHANNEL, REACTION_TYPE } from '../constants';

@Injectable()
export class ReactionService {
  constructor(
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(REACT_MODEL_PROVIDER)
    private readonly reactionModel: Model<ReactionModel>,
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    private readonly conversationService: ConversationService,
    private readonly messageService: MessageService,
    private readonly socketUserService: SocketUserService
  ) {}

  public async findByQuery(payload) {
    return this.reactionModel.find(payload);
  }

  public async create(
    data: ReactionCreatePayload,
    req: any
  ): Promise<ReactionDto> {
    const { user } = req;
    const reaction = { ...data } as any;
    const existReact = await this.reactionModel.findOne({
      objectType: reaction.objectType,
      objectId: reaction.objectId,
      createdBy: user._id,
      action: reaction.action
    });

    if (existReact) {
      return existReact;
    }

    reaction.createdBy = user._id;
    reaction.createdAt = new Date();
    reaction.updatedAt = new Date();

    const newreaction = await this.reactionModel.create(reaction);
    await this.queueEventService.publish(
      new QueueEvent({
        channel: REACTION_CHANNEL,
        eventName: EVENT.CREATED,
        data: new ReactionDto(newreaction)
      })
    );

    if (reaction.objectType === REACTION_TYPE.REELS) {
      const file = await this.fileService.findById(reaction.objectId);
      if (!file) throw new NotFoundException();

      const performer = await this.performerService.findById(file.createdBy);
      if (!performer) throw new NotFoundException();

      const sender = {
        source: 'user',
        sourceId: user._id
      };

      const receiver = {
        source: 'performer',
        sourceId: performer._id
      };

      const payload = {
        type: MESSAGE_TYPE.TEXT,
        text: `${user.username} has liked your reel`,
        fileId: file._id
      }

      const conversation = await this.conversationService.createPrivateConversation(
        sender,
        receiver
      );

      await this.messageService.createPrivateMessageFromConversation(
        conversation._id,
        payload,
        {
          source: sender.source,
          sourceId: sender.sourceId
        },
        req
      );
    }

    return newreaction;
  }

  public async remove(payload: ReactionCreatePayload, user: UserDto) {
    const reaction = await this.reactionModel.findOne({
      objectType: payload.objectType || REACTION_TYPE.VIDEO,
      objectId: payload.objectId,
      createdBy: user._id,
      action: payload.action
    });

    if (!reaction) {
      return false;
    }

    await reaction.remove();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: REACTION_CHANNEL,
        eventName: EVENT.DELETED,
        data: new ReactionDto(reaction)
      })
    );
    return true;
  }

  public async search(
    req: ReactionSearchRequestPayload
  ): Promise<PageableData<ReactionDto>> {
    const query = {} as any;
    if (req.objectId) {
      query.objectId = req.objectId;
    }
    const sort = {
      createdAt: -1
    };
    const [data, total] = await Promise.all([
      this.reactionModel
        .find(query)
        .sort(sort)
        .limit(req.limit ? parseInt(req.limit as unknown as string, 10) : 10)
        .skip(parseInt(req.offset as unknown as string, 10)),
      this.reactionModel.countDocuments(query)
    ]);
    const reactions = data.map((d) => new ReactionDto(d));
    const UIds = data.map((d) => d.createdBy);
    const [users, performers] = await Promise.all([
      UIds.length ? this.userService.findByIds(UIds) : [],
      UIds.length ? this.performerService.findByIds(UIds) : []
    ]);
    reactions.forEach((reaction: ReactionDto) => {
      const performer = performers.find(
        (p) => p._id?.toString() === reaction.createdBy?.toString()
      );
      const user = users.find(
        (u) => u._id?.toString() === reaction.createdBy?.toString()
      );
      // eslint-disable-next-line no-param-reassign
      reaction.creator = performer || user;
    });
    return {
      data: reactions,
      total
    };
  }


  public async checkExisting(objectId: string | ObjectId, userId: string | ObjectId, action: string, objectType: string) {
    return this.reactionModel.countDocuments({
      objectId, createdBy: userId, action, objectType
    });
  }
}
