import { BadRequestException, Body, Controller, Delete, Get, HttpCode, HttpStatus, Injectable, Param, Post, Put, UseGuards, UsePipes, ValidationPipe } from "@nestjs/common";
import { DataResponse } from "src/kernel";
import { CurrentUser, Roles } from "src/modules/auth/decorators";
import { RoleGuard } from "src/modules/auth/guards";
import { PerformerDto } from "src/modules/performer/dtos";
import { TelegramChannelService } from "../services/channel.service";
import { ChannelCreatePayload } from "../payloads/channel-create.payload";
import { ChannelTelegramDto } from "../dtos/channel.dto";
import { TelegramService } from "../services/telegram.service";

Injectable()
@Controller('telegram/channel')
export class TelegramChannelController {
  constructor(
    private readonly channelService: TelegramChannelService,
    private readonly telegramService: TelegramService
  ) {}


  @Post('')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async createChannel(
    @Body() payload: ChannelCreatePayload,
    @CurrentUser() performer: PerformerDto) {
    const data = await this.channelService.createChannel(payload, performer._id);
    return DataResponse.ok(data);
  }

  @Get('')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getChannel(
    @CurrentUser() performer: PerformerDto) {
    const data = await this.channelService.getAllChannel(performer._id);
    return DataResponse.ok(data);
  }

  @Put('/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async updateChannel(
    @Body() payload: ChannelCreatePayload,
    @Param('id') id: string 
    ) {
    const data = await this.channelService.updateChannel(payload, id);
    return DataResponse.ok(new ChannelTelegramDto(data).toResponse());
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async deleteChannel(
    @Param('id') id: string 
    ) {
    await this.channelService.deleteChannel(id);
    return DataResponse.ok(true);
  }

  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async findById(
    @Param('id') id: string 
    ) {
    const data = await this.channelService.findById(id);
    return DataResponse.ok(new ChannelTelegramDto(data).toResponse());
  }

  @Post('/:id/test')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async test(
    @Param('id') id: string 
    ) {
    const data = await this.channelService.findById(id);
    if(!data.chatId) {
      throw new BadRequestException('Please update bot token and channel id!');
    }
    const result = await this.telegramService.postMessage({
      chatId: data.chatId,
      text: 'This is test message'
    })
    return DataResponse.ok(result);
  }

  @Get('/result/updates')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getResults() {
    const result = await this.telegramService.getUpdate()
    return DataResponse.ok(result);
  }
}