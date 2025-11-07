import { Inject, Injectable } from "@nestjs/common";
import { Model, ObjectId } from "mongoose";
import { CHANNEL_MODEL_PROVIDER } from "../providers";
import { ChannelModel } from "../models/channel.model";
import { ChannelCreatePayload } from "../payloads/channel-create.payload";
import { ChannelNotFoundException } from "../exceptions/not-found-channel.exception";

@Injectable()
export class TelegramChannelService {
  constructor(
    @Inject(CHANNEL_MODEL_PROVIDER)
    private readonly channelModel: Model<ChannelModel>
  ) { }

  public async createChannel(payload: ChannelCreatePayload, performerId: ObjectId | string): Promise<ChannelModel> {
    const telegramChannel = await this.channelModel.create({
      ...payload,
      performerId
    });
    return telegramChannel
  }

  public async getAllChannel(performerId: ObjectId | string) {
    const channels = await this.channelModel.find({
      performerId
    });
    return channels
  }

  public async updateChannel(payload: ChannelCreatePayload, id: string | ObjectId): Promise<ChannelModel> {
    const channel = await this.channelModel.findById({
      _id: id
    })
    if(!channel) {
      throw new ChannelNotFoundException();
    }

    channel.channelName = payload.channelName;
    channel.status = payload.status;
    channel.chatId = payload.chatId;
    channel.botToken = payload.botToken;

    await channel.save();
    return channel;
  }

  public async deleteChannel(id: string | ObjectId): Promise<boolean> {
    const channel = await this.channelModel.findById({
      _id: id
    })
    if(!channel) {
      throw new ChannelNotFoundException();
    }

    channel.remove();
    return true;
  }

  public async findById(id: string | ObjectId) {
    const channel = await this.channelModel.findById({
      _id: id
    })
    if(!channel) {
      throw new ChannelNotFoundException();
    }
    return channel;
  }
}