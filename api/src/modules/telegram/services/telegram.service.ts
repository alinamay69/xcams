import { Injectable } from "@nestjs/common";
import { SettingService } from "src/modules/settings";
import { SETTING_KEYS } from "src/modules/settings/constants";
import * as Tgfancy from 'tgfancy'

@Injectable()
export class TelegramService {
  constructor(
    private readonly settingService: SettingService
  ) { }

  public async connect() {
    const [botToken] = await Promise.all([
      this.settingService.getKeyValue(SETTING_KEYS.TELEGRAM_BOT_TOKEN)
    ]);

    return new Tgfancy(botToken, {
      tgfancy: {
        textPaging: true
      }
    });
  }

  public async getUpdate() {
    const connection = await this.connect();
    const result = await connection.getUpdates();
    return result;
  }

  public async postMessage(payload) {
    const connection = await this.connect();
    const joinedChat = await this.getChat(payload.chatId) as any;
    
    const result = await connection.sendMessage(joinedChat.id, payload.text);
    return result;
  }

  public async getChat(chatId: string) {
    const connection = await this.connect();
    const joinedChat = await connection.getChat(chatId);

    if (!joinedChat) return false;
    return joinedChat;
  }

  public async postVideo(payload) {
    const connection = await this.connect();
    const joinedChat = await this.getChat(payload.chatId) as any;
    const result = await connection.sendVideo(joinedChat.id, payload.video, { caption: payload.template });
    return result;
  }

  public async postPhoto(payload) {
    const connection = await this.connect();
    const joinedChat = await this.getChat(payload.chatId) as any;
    const result = await connection.sendPhoto(joinedChat.id, payload.photo, { caption: payload.template });
    return result;
  }
}