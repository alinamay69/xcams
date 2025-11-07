import { ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { PerformerDto } from "src/modules/performer/dtos";
import { Model } from "mongoose";
import { EntityNotFoundException } from "src/kernel";
import { StreamGoalPayload } from "../payloads";
import { StreamService } from ".";
import { STREAM_GOAL_MODEL_PROVIDER } from "../providers/stream.provider";
import { StreamGoalModel } from "../models";
import { StreamGoalResponse } from "../interface";
import { StreamGoalDto } from "../dtos";

@Injectable()

export class StreamGoalsServide {
  constructor(
    @Inject(STREAM_GOAL_MODEL_PROVIDER)
    private readonly StreamGoal: Model<StreamGoalModel>,
    private readonly streamService: StreamService
  ) {}

  async create(
    streamId: string,
    payload: StreamGoalPayload,
    currentUser: PerformerDto
  ): Promise<StreamGoalResponse> {
    const stream = await this.streamService.findById(streamId);
    if (!stream) throw new EntityNotFoundException();

    if (!stream.performerId.equals(currentUser._id)) {
      throw new ForbiddenException();
    }

    const goal = await this.StreamGoal.findOne({
      streamId: stream._id
    });

    if (!goal) {
      await this.StreamGoal.create({
        performerId: stream.performerId,
        streamId: stream._id
      })
    }

    await this.StreamGoal.updateOne({
      streamId: stream._id
    }, {
      $set: {
        goals: payload.goals
      }
    })

    return new StreamGoalDto(goal).toResponse();
  }

  public async loadGoals(streamId: string): Promise<any> {
    const stream = await this.streamService.findById(streamId);
    if (!stream) throw new EntityNotFoundException();

    const goal = await this.StreamGoal.findOne({
      streamId: stream._id
    });

    if (!goal) return {success: false};

    return new StreamGoalDto(goal).toResponse();
  }
}