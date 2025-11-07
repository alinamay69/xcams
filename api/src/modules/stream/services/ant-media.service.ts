import { Inject, Injectable, Logger } from '@nestjs/common';
import { Model } from 'mongoose';
import { ConversationService } from 'src/modules/message/services';
import { SocketUserService } from 'src/modules/socket/services/socket-user.service';
import { UserService } from 'src/modules/user/services';
import { UserDto } from 'src/modules/user/dtos';
import {
  GROUP_CHAT,
  PRIVATE_CHAT,
  PUBLIC_CHAT,
  STREAM_INFORMATION_CHANGED,
  STREAM_LEFT
} from '../constant';
import { STREAM_MODEL_PROVIDER } from '../providers/stream.provider';
import { StreamModel } from '../models';
import { RequestService } from './request.service';

@Injectable()
export class AntMediaService {
  private readonly logger = new Logger();

  constructor(
    @Inject(STREAM_MODEL_PROVIDER)
    private readonly streamModel: Model<StreamModel>,
    private readonly conversationService: ConversationService,
    private readonly requestService: RequestService,
    private readonly socketUserService: SocketUserService,
    private readonly userService: UserService
  ) {}

  public async callback(payload: any): Promise<StreamModel> {
    try {
      const { id, action, category } = payload;
      const response = await this.requestService.getBroadcast(id);
      if (response.status) {
        return;
      }

      if (!response.data.metaData) return;

      const metadata = JSON.parse(response.data.metaData);
      // const { conversationId, streamId, performerId } = metadata;
      const { conversationId, streamId, publisher } = metadata;

      const [conversation, stream] = await Promise.all([
        this.conversationService.findById(conversationId),
        this.streamModel.findById(streamId)
      ]);
      if (!conversation || !stream) {
        return;
      }

      const roomName = this.conversationService.serializeConversation(
        conversationId,
        conversation.type
      );

      if (action === 'liveStreamStarted') {
        stream.performerId.equals(publisher) && await this.streamModel.updateOne(
          { _id: streamId },
          { $set: { isStreaming: true, updatedAt: new Date() } }
        );
        if (category === PUBLIC_CHAT) {
          // await Promise.all([
          //   this.performerService.goLive(uId),
          //   this.performerService.setStreamingStatus(
          //     uId,
          //     ChatRoomType.PUBLIC_CHAT
          //   )
          // ]);
          // await this.socketUserService.emitToRoom(
          //   roomName,
          //   'join-broadcaster',
          //   {
          //     performerId: uId
          //   }
          // );
        } else if (category === PRIVATE_CHAT) {
          //   this.socketUserService.emitToUsers(uId, 'liveStreamStarted', {
          //     conversationId: conversation._id,
          //     streamId: id
          //   });
          // } else if (category === GROUP_CHAT) {
          //   this.socketUserService.emitToUsers(uId, 'liveStreamStarted', {
          //     conversationId: conversation._id,
          //     streamId: id
          //   });
          // }
        }
      } else if (action === 'liveStreamEnded') {
        stream.performerId.equals(publisher) && await this.streamModel.updateOne(
          { _id: streamId },
          {
            $set: {
              isStreaming: false,
              lastStreamingTime: new Date(),
              updatedAt: new Date()
            },
            $pull: {
              streamIds: id
            }
          }
        );
        await this.socketUserService.emitToRoom(roomName, STREAM_LEFT, {
          streamId: id,
          conversationId
        });
        if (category === PUBLIC_CHAT) {
          // await this.socketUserService.emitToRoom(roomName, 'model-left', {
          //   performerId: uId
          // });
          // const { startTime } = response.data;
          // if (startTime) {
          //   const streamTime =
          //     moment()
          //       .toDate()
          //       .getTime() - startTime;
          //   this.performerService.updateLastStreamingTime(uId, streamTime);
          // }
        } else if (category === PRIVATE_CHAT) {
          // this.socketUserService.emitToUsers(uId, 'liveStreamEnded', {
          //   conversationId: conversation._id,
          //   streamId: id
          // });
        } else if (category === GROUP_CHAT) {
          // this.socketUserService.emitToUsers(uId, 'liveStreamEnded', {
          //   conversationId: conversation._id,
          //   streamId: id
          // });
          await this.socketUserService.removeConnectionFromRoom(roomName, publisher);
          const connections =
            await this.socketUserService.getRoomUserConnections(roomName);
          const memberIds: string[] = [];
          Object.keys(connections).forEach((uid) => {
            const value = connections[uid].split(',');
            if (value[0] === 'member') {
              memberIds.push(uid);
            }
          });
          const members = memberIds.length
            ? await this.userService.findByIds(memberIds)
            : [];
          const data = {
            conversationId,
            total: members.length,
            members: members.map((member) => new UserDto(member).toResponse())
          };
          this.socketUserService.emitToRoom(
            roomName,
            STREAM_INFORMATION_CHANGED,
            data
          );
        }
      }
    } catch (e) {
      this.logger.error('Handle Data Callback', e);
    }
  }
}
