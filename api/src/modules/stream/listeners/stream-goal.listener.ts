import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { QueueEvent, QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { ConversationService } from 'src/modules/message/services';
import { Model } from 'mongoose';
import { findLastIndex } from 'lodash';
import { generateUuid } from 'src/kernel/helpers/string.helper';
import { SocketUserService } from 'src/modules/socket/services/socket-user.service';
import { STREAM_GOAL_CHANNEL } from '../constant';
import { StreamGoalsServide } from '../services';
import { STREAM_GOAL_MODEL_PROVIDER } from '../providers/stream.provider';
import { StreamGoalModel } from '../models';
import { Goal } from '../dtos';

const TIPPING_PERFORMER_SUCCESS = 'TIPPING_PERFORMER_SUCCESS';

@Injectable()
export class StreamGoalListener implements OnModuleInit {
  private logger = new Logger(StreamGoalListener.name);

  constructor(
    private readonly streamGoalService: StreamGoalsServide,
    private readonly conversationService: ConversationService,
    private readonly queueEventService: QueueEventService,
    @Inject(STREAM_GOAL_MODEL_PROVIDER)
    private readonly StreamGoal: Model<StreamGoalModel>,
    private readonly socketUserService: SocketUserService
  ) {}

  onModuleInit() {
    this.queueEventService.subscribe(
      STREAM_GOAL_CHANNEL,
      TIPPING_PERFORMER_SUCCESS,
      this.subscriber.bind(this)
    );
  }

  async subscriber(event: QueueEvent) {
    try {
      const {
        eventName,
        data: { conversationId, token = 0 }
      } = event;
      if (eventName !== EVENT.CREATED || !conversationId || token <= 0) return;
      const conversation = await this.conversationService.findById(
        conversationId
      );
      if (!conversation) return;
      if (conversation.streamId) {
        const streamGoal = await this.StreamGoal.findOne({streamId: conversation.streamId});
        if (!streamGoal) return;

        const index = findLastIndex(streamGoal.goals.sort((a, b) => a.token > b.token) as Goal[], ((goal:  Goal) => goal.token <= token));

        if (index > -1) {
          const message = {
            conversationId: conversation._id,
            _id: generateUuid(),
            text: `&#128681 Goal #${streamGoal.goals[index].ordering} - ${streamGoal.goals[index].name} reached`,
            type: 'notification'
          };

          await Promise.all([
            conversation &&
              this.socketUserService.emitToRoom(
                this.conversationService.serializeConversation(
                  conversation._id,
                  conversation.type
                ),
                `message_created_conversation_${ conversation._id}`,
                message
              )
          ]);
        }
      }


    } catch (e) {
      this.logger.error(e);
    }
  }
}
