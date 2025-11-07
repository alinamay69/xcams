import {
  Injectable,
  Inject,
  forwardRef,
  ForbiddenException,
  Logger,
  BadRequestException
} from '@nestjs/common';
import { PerformerService } from 'src/modules/performer/services';
import { FilterQuery, Model } from 'mongoose';
import { ObjectId } from 'mongodb';
import { EntityNotFoundException } from 'src/kernel';
import { ConversationService } from 'src/modules/message/services';
import { UserDto } from 'src/modules/user/dtos';
import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';
import { plainToClass } from 'class-transformer';
import { ConversationDto } from 'src/modules/message/dtos';
import { Status, Role, ChatRoomType, BroadcastType } from '../constant';
import { AntMediaDataCallback, IStream, StreamDto } from '../dtos';
import { RequestService } from './request.service';
import { SocketUserService } from '../../socket/services/socket-user.service';
import { StreamModel } from '../models';
import { STREAM_MODEL_PROVIDER } from '../providers/stream.provider';
import {
  StreamOfflineException,
  ParticipantJoinLimitException,
  StreamServerErrorException,
  StreamPublishingException,
  NotEnoughTierLimitExeption
} from '../exceptions';
import { TokenNotEnoughException } from '../exceptions/token-not-enough';
import { TokenCreatePayload } from '../payloads';

@Injectable()
export class StreamService {
  private readonly logger = new Logger(StreamService.name);

  constructor(
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(STREAM_MODEL_PROVIDER)
    private readonly streamModel: Model<StreamModel>,
    private readonly conversationService: ConversationService,
    private readonly socketUserService: SocketUserService,
    private readonly requestService: RequestService
  ) {}

  async findById(id: string | ObjectId) {
    return this.streamModel.findOne({ _id: id });
  }

  public async findByPerformerId(
    performerId: string | ObjectId,
    payload: FilterQuery<StreamModel> = {}
  ): Promise<StreamModel> {
    const stream = await this.streamModel.findOne({ performerId, ...payload });
    return stream;
  }

  async create(options: { performerId: string | ObjectId; type: string }) {
    return this.streamModel.create(options);
  }

  public async goLive(performerId: ObjectId, options?: {
    categoryIds: string[] | ObjectId[]
  }) {
    let stream = await this.streamModel.findOne({
      performerId,
      type: ChatRoomType.PUBLIC_CHAT
    });
    
    if (!stream) {
      stream = await this.streamModel.create({
        performerId,
        type: ChatRoomType.PUBLIC_CHAT,
        startStreamTime: new Date()
      });
    }

    await this.streamModel.updateOne(
      { _id: stream._id },
      { $set: {
        categoryIds: options?.categoryIds || [],
        startStreamTime: new Date() }
      }
    )

    if (options?.categoryIds) {
      await this.performerService.updateLiveCategoryIds(performerId, options.categoryIds || [])
    }

    let conversation = await this.conversationService.findOne({
      type: 'stream_public',
      streamId: stream._id,
      performerId
    });

    if (!conversation) {
      conversation = await this.conversationService.createStreamConversation(
        new StreamDto(stream)
      );
    }

    const existingStream = await this.requestService.getBroadcast(stream._id);
    if (existingStream && existingStream.data.status === 'broadcasting') {
      return { conversation, sessionId: stream._id };
    }

    if (existingStream && existingStream.data.status !== 'finished') {
      await this.requestService.stopBroadcast(stream._id);
    }
    
    const postData = {
      streamId: stream._id,
      category: ChatRoomType.PUBLIC_CHAT,
      description: 'Live Chat',
      type: BroadcastType.LiveStream,
      listenerHookURL: new URL(
        'streaming/antmedia/callback',
        process.env.BASE_URL
      ),
      // listenerHookURL: 'https://webhook.site/413bfe43-9a34-4aea-b851-e0ed7c065c0d',
      metaData: JSON.stringify({
        uId: performerId?.toString(),
        streamId: stream._id,
        conversationId: conversation._id
      })
    };

    const result = await this.requestService.create(postData);

    if (result.status && result.data?.status !== 200) {
      // Xử lý trường hợp Ant Media Server trả về lỗi
      throw new StreamServerErrorException({
        message: result.data?.data?.message || 'Failed to create live stream',
        error: result.data,
        status: result.data?.status
      });
    }

    // const broadcast = await this.requestService.getBroadcast(stream._id);
    // if (broadcast.status) {
    //   throw new EntityNotFoundException();
    // }

    // if (broadcast.data.status === 'broadcasting') {
    //   throw new StreamPublishingException();
    // }

    return { conversation, sessionId: stream._id };
  }

  public async joinPublicChat(performerId: string | ObjectId, currentUser?: UserDto) {
    const performer = await this.performerService.findById(performerId);
    if (!performer) {
      throw new EntityNotFoundException();
    }

    const stream = await this.streamModel.findOne({
      performerId,
      type: ChatRoomType.PUBLIC_CHAT
    });

    if (!stream) {
      throw new EntityNotFoundException();
    }

    const response = await this.requestService.getBroadcast(stream._id);
    const { status, data, message } = response;
    if (status) {
      throw new StreamServerErrorException({
        message,
        error: data.data,
        status: data.status
      });
    }

    if (data.status === Status.FINISHED) {
      throw new StreamOfflineException();
    }

    if((performer.badgingTierToken > 0 && !currentUser) || (performer.badgingTierToken > 0 && currentUser && currentUser.stats.totalTokenSpent < performer.badgingTierToken)) {
      throw new NotEnoughTierLimitExeption();
    }

    if (!stream.isStreaming) {
      throw new StreamOfflineException();
    }

    return { sessionId: stream._id };
  }

  public async requestPrivateChat(
    user: UserDto,
    performerId: string | ObjectId
  ) {
    const performer = await this.performerService.findById(performerId);
    if (!performer) {
      throw new EntityNotFoundException();
    }

    if (user.balance < performer.privateCallPrice) {
      throw new TokenNotEnoughException();
    }

    const stream = await this.streamModel.create({
      performerId,
      userIds: [user._id],
      type: ChatRoomType.PRIVATE_CHAT,
      isStreaming: true
    });
    const recipients = [
      { source: 'performer', sourceId: new ObjectId(performerId) },
      { source: 'user', sourceId: user._id }
    ];
    const conversation = await this.conversationService.createStreamConversation(
      new StreamDto(stream),
      recipients
    );

    return { conversation };
  }

  public async accpetPrivateChat(id: string, performerId: ObjectId) {
    const conversation = await this.conversationService.findById(id);
    if (!conversation) {
      throw new EntityNotFoundException();
    }

    const recipent = conversation.recipients.find(
      r =>
        r.sourceId?.toString() === performerId?.toString() &&
        r.source === 'performer'
    );
    if (!recipent) {
      throw new ForbiddenException();
    }

    const stream = await this.streamModel.findById(conversation.streamId);
    if (!stream && stream.performerId !== performerId) {
      throw new ForbiddenException();
    }

    if (!stream.isStreaming) {
      throw new StreamOfflineException();
    }

    // const postData = {
    //   streamId: stream._id,
    //   category: ChatRoomType.PRIVATE_CHAT,
    //   description: 'Live Chat',
    //   type: BroadcastType.LiveStream,
    //   listenerHookURL: new URL(
    //     'streaming/antmedia/callback',
    //     process.env.BASE_URL
    //   ),
    //   metaData: JSON.stringify({
    //     uId: performerId?.toString(),
    //     streamId: stream._id,
    //     conversationId: conversation._id
    //   })
    // };

    // const result = await this.requestService.create(postData);

    // if (result.status) {
    //   throw new StreamServerErrorException({
    //     message: result.data?.data?.message,
    //     error: result.data,
    //     status: result.data?.status
    //   });
    // }

    // const broadcast = await this.requestService.getBroadcast(stream._id);
    // if (broadcast.status) {
    //   throw new EntityNotFoundException();
    // }

    // if (broadcast.data.status === 'broadcasting') {
    //   throw new StreamPublishingException();
    // }

    return { conversation, sessionId: stream.sessionId };
  }

  public async startGroupChat(performerId: ObjectId) {
    const streams = await this.streamModel.find({
      performerId,
      type: ChatRoomType.GROUP_CHAT,
      isStreaming: true
    });

    if (streams.length) {
      const streamIds = streams.map(stream => stream._id);
      await this.streamModel.updateMany(
        { _id: { $in: streamIds } },
        { $set: { isStreaming: false } }
      );
    }

    const stream = await this.streamModel.create({
      performerId,
      userIds: [],
      type: ChatRoomType.GROUP_CHAT
    });
    const recipients = [{ source: 'performer', sourceId: performerId }];
    const conversation = await this.conversationService.createStreamConversation(
      new StreamDto(stream),
      recipients
    );

    const postData = {
      streamId: stream._id,
      category: ChatRoomType.GROUP_CHAT,
      description: 'Live Chat',
      type: BroadcastType.LiveStream,
      listenerHookURL: new URL(
        'streaming/antmedia/callback',
        process.env.BASE_URL
      ),
      metaData: JSON.stringify({
        uId: performerId?.toString(),
        streamId: stream._id,
        conversationId: conversation._id
      })
    };

    const result = await this.requestService.create(postData);

    if (result.status) {
      throw new StreamServerErrorException({
        message: result.data?.data?.message,
        error: result.data,
        status: result.data?.status
      });
    }

    const broadcast = await this.requestService.getBroadcast(stream._id);
    if (broadcast.status) {
      throw new EntityNotFoundException();
    }

    if (broadcast.data.status === 'broadcasting') {
      throw new StreamPublishingException();
    }

    return { conversation, sessionId: stream.sessionId, data: broadcast.data };
  }

  public async joinGroupChat(performerId: string, user: UserDto) {
    const performer = await this.performerService.findById(performerId);
    if (!performer) {
      throw new EntityNotFoundException();
    }

    if (user.balance < performer.groupCallPrice) {
      throw new TokenNotEnoughException();
    }

    const stream = await this.streamModel.findOne({
      performerId,
      type: ChatRoomType.GROUP_CHAT,
      isStreaming: true
    });

    if (!stream || (stream && !stream.isStreaming)) {
      throw new StreamOfflineException('Model is not available in Group chat');
    }

    const conversation = await this.conversationService.findOne({
      streamId: stream._id
    });
    if (!conversation) {
      throw new EntityNotFoundException();
    }

    const numberOfParticipant = conversation.recipients.length - 1;
    const { maxParticipantsAllowed } = performer;
    if (
      maxParticipantsAllowed &&
      numberOfParticipant > maxParticipantsAllowed
    ) {
      throw new ParticipantJoinLimitException();
    }

    const streamId = `${stream.type}-${stream._id}-${performerId}`;
    const result = await this.requestService.getBroadcast(streamId);
    if (result.status) throw new StreamServerErrorException({
      message: result.data?.data?.message,
      error: result.data,
      status: result.data?.status
    });

    if (result.data.status !== Status.BROADCASTING) throw new StreamOfflineException();

    if (result.data.startTime > 0 && moment(result.data.startTime).add(15, 'seconds').isAfter(moment())) throw new StreamOfflineException();

    const roomName = this.conversationService.serializeConversation(
      conversation._id,
      conversation.type
    );
    const connection =
            await this.socketUserService.getConnectionValue(roomName, user._id?.toString());
    if (connection) {
      throw new BadRequestException('Please wait a moment before starting join');
    }
    // const event: QueueEvent = {
    //   channel: LIVE_STREAM_CHANNEL,
    //   eventName: EVENT_NAME.CONNECTED,
    //   data: stream
    // };
    // this.queueEventService.publish(event);
    const joinedTheRoom = conversation.recipients.find(
      recipient => recipient.sourceId?.toString() === user._id?.toString()
    );
    if (!joinedTheRoom) {
      const recipient = {
        source: 'user',
        sourceId: user._id
      };
      await this.conversationService.addRecipient(conversation._id, recipient);
    }

    return { conversation, sessionId: stream.sessionId };
  }

  public async handleAntMediaSendDataCallback(
    data: AntMediaDataCallback
  ): Promise<StreamModel> {
    try {
      const { id, action, category } = data;
      const response = await this.requestService.getBroadcast(id);
      if (response.status) {
        return;
      }

      if (!response.data.metaData) return;

      const metadata = JSON.parse(response.data.metaData);
      const { conversationId, streamId, uId } = metadata;

      const conversation = await this.conversationService.findById(
        conversationId
      );
      if (!conversation) {
        return;
      }

      const roomName = plainToClass(ConversationDto, conversation).slugfigy();

      if (action === 'liveStreamStarted') {
        await this.streamModel.updateOne(
          { _id: streamId },
          { $set: { isStreaming: true, updatedAt: new Date() } }
        );
        if (category === ChatRoomType.PUBLIC_CHAT) {
          await Promise.all([
            this.performerService.goLive(uId),
            this.performerService.setStreamingStatus(
              uId,
              ChatRoomType.PUBLIC_CHAT
            )
          ]);

          await this.socketUserService.emitToRoom(
            roomName,
            'join-broadcaster',
            {
              performerId: uId
            }
          );
        } else if (category === ChatRoomType.PRIVATE_CHAT) {
          this.socketUserService.emitToUsers(uId, 'liveStreamStarted', {
            conversationId: conversation._id,
            streamId: id
          });
        } else if (category === ChatRoomType.GROUP_CHAT) {
          this.socketUserService.emitToUsers(uId, 'liveStreamStarted', {
            conversationId: conversation._id,
            streamId: id
          });
        }
      } else if (action === 'liveStreamEnded') {
        await this.streamModel.updateOne(
          { _id: streamId },
          {
            $set: {
              isStreaming: false,
              lastStreamingTime: new Date(),
              updatedAt: new Date()
            }
          }
        );
        if (category === ChatRoomType.PUBLIC_CHAT) {
          await this.socketUserService.emitToRoom(roomName, 'model-left', {
            performerId: uId
          });
          const { startTime } = response.data;
          if (startTime) {
            const streamTime =
              moment()
                .toDate()
                .getTime() - startTime;
            this.performerService.updateLastStreamingTime(uId, streamTime);
          }
        } else if (category === ChatRoomType.PRIVATE_CHAT) {
          this.socketUserService.emitToUsers(uId, 'liveStreamEnded', {
            conversationId: conversation._id,
            streamId: id
          });
        } else if (category === ChatRoomType.GROUP_CHAT) {
          this.socketUserService.emitToUsers(uId, 'liveStreamEnded', {
            conversationId: conversation._id,
            streamId: id
          });
        }
      }
    } catch (e) {
      this.logger.error('Handle Data Callback', e);
    }
  }

  public async getOneTimeToken(payload: TokenCreatePayload, userId: string) {
    const { id } = payload;
    let streamId = id;
    if (
      id.indexOf(ChatRoomType.PRIVATE_CHAT) === 0 ||
      id.indexOf(ChatRoomType.GROUP_CHAT) === 0
    ) {
      [, streamId] = id.split('-');
    }

    const [stream, conversation] = await Promise.all([
      this.streamModel.findOne({ _id: streamId }),
      this.conversationService.findOne({ streamId })
    ]);

    if (!stream || !conversation) {
      throw new EntityNotFoundException();
    }

    const roomId = this.conversationService.serializeConversation(
      conversation._id,
      conversation.type
    );
    const connections = await this.socketUserService.getRoomUserConnections(
      roomId
    );
    const memberIds: string[] = [];
    Object.keys(connections).forEach(v => {
      memberIds.push(v);
    });

    if (!memberIds.includes(userId)) {
      throw new ForbiddenException();
    }

    const resp = await this.requestService.generateOneTimeToken(id, payload);
    return resp.data;
  }

  public generateId(
    streamId: string | ObjectId,
    role: Role,
    uId: string | ObjectId
  ) {
    return [streamId, role, uId].join('-');
  }

  public parseDataFromId(id: string) {
    const result = id.split('-');
    return result;
  }

  public async getSessionId(
    performerId: string | ObjectId,
    type: string
  ): Promise<string> {
    let stream = await this.streamModel.findOne({ performerId, type });
    if (!stream) {
      const data: IStream = {
        sessionId: uuidv4(),
        performerId,
        type
      };
      stream = await this.streamModel.create(data);
    }

    return stream.sessionId;
  }

  public getPublicStream(performerId: string) {
    return this.streamModel.findOne({ isStreaming: true, performerId });
  }

  public async getStream(streamId: string) {
    try {
      const result = await this.requestService.getBroadcastResponse(streamId);
      return result;
    } catch (e) {
      throw new BadRequestException(e);
    }
  }
}
