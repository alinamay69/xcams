/* eslint-disable no-await-in-loop */
import { Injectable, Inject } from '@nestjs/common';
import { QueueEventService, QueueEvent } from 'src/kernel';
import { Model } from 'mongoose';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { PerformerService } from 'src/modules/performer/services';
import { FileService } from 'src/modules/file/services';
import { PERFORMER_GALLERY_MODEL_PROVIDER, PERFORMER_PHOTO_MODEL_PROVIDER } from 'src/modules/performer-assets/providers';
import { GalleryModel, PhotoModel } from 'src/modules/performer-assets/models';
import moment = require('moment');
import { TelegramService } from './telegram.service';
import { ChannelModel } from '../models/channel.model';
import { CHANNEL_MODEL_PROVIDER } from '../providers';
import { POST_GALLERY_TELEGRAM_CHANNEL, POST_STREAM_TELEGRAM_CHANNEL, POST_VIDEO_TELEGRAM_CHANNEL } from '../constants';
import { TelegramChannelService } from './channel.service';

const HANDLE_AUTO_POST_VIDEO_TO_TELEGRAM_CHANNEL = 'HANDLE_AUTO_POST_VIDEO_TO_TELEGRAM_CHANNEL';
const HANDLE_AUTO_POST_GALLERY_TO_TELEGRAM_CHANNEL = 'HANDLE_AUTO_POST_GALLERY_TO_TELEGRAM_CHANNEL';
const HANDLE_AUTO_POST_STREAM_TO_TELEGRAM_CHANNEL = 'HANDLE_AUTO_POST_STREAM_TO_TELEGRAM_CHANNEL';

@Injectable()
export class TelegramPostToChannelListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(CHANNEL_MODEL_PROVIDER)
    private readonly channelModel: Model<ChannelModel>,
    private readonly performerService: PerformerService,
    private readonly telegramService: TelegramService,
    private readonly telegramChannelService: TelegramChannelService,
    private readonly fileService: FileService,
    @Inject(PERFORMER_GALLERY_MODEL_PROVIDER)
    private readonly galleryModel: Model<GalleryModel>,
    @Inject(PERFORMER_PHOTO_MODEL_PROVIDER)
    private readonly photoModel: Model<PhotoModel>
  ) {
    this.queueEventService.subscribe(
      POST_VIDEO_TELEGRAM_CHANNEL,
      HANDLE_AUTO_POST_VIDEO_TO_TELEGRAM_CHANNEL,
      this.postVideo.bind(this)
    );

    this.queueEventService.subscribe(
      POST_GALLERY_TELEGRAM_CHANNEL,
      HANDLE_AUTO_POST_GALLERY_TO_TELEGRAM_CHANNEL,
      this.postGallery.bind(this)
    );

    this.queueEventService.subscribe(
      POST_STREAM_TELEGRAM_CHANNEL,
      HANDLE_AUTO_POST_STREAM_TO_TELEGRAM_CHANNEL,
      this.postPublicStream.bind(this)
    );
  }

  private async postVideo(event: QueueEvent) {
    try {
      const { performerId, video } = event.data;

      const telegramChannels = await this.telegramChannelService.getAllChannel(performerId);

      const performer = await this.performerService.findById(performerId);
      if (!performer) {
        return false;
      }

      if (!video) return false;
      const videoFile = await this.fileService.findById(video.fileId);

      // change default template
      let template = SettingService.getValueByKey(SETTING_KEYS.TELEGRAM_TWEET_VIDEO_TEMPLATE) || `Check my latest video at https://${process.env.DOMAIN}/performer/[[USERNAME]]`;
      template = template.replaceAll('[[USERNAME]]', performer.username);
      template = template.replaceAll('[[VIDEO_ID]]', video?.slug || video?._id);
      template = template.replaceAll('[[VIDEO_NAME]]', video?.slug || video?.title);
      template = template.replaceAll('[[VIDEO_DESCRIPTION]]', video?.description || '');


      // eslint-disable-next-line no-restricted-syntax
      for (const channel of telegramChannels) {
        !video.isSaleVideo ? await this.telegramService.postVideo({ chatId: channel.chatId, video: videoFile.absolutePath, template }) :
          await this.telegramService.postMessage({ chatId: channel.chatId, text: `I have upload a video with some fee, check it now: ${template}` })
      }

      return true;
    } catch (e) {
      console.log(e);
      return false

    }
  }

  public async postGallery(event: QueueEvent) {

    try {
      const { galleryId, photoId } = event.data;

      const [gallery, photo] = await Promise.all([
        this.galleryModel.findById(galleryId),
        this.photoModel.findById(photoId)
      ]);


      if (!gallery) return false;

      const performer = await this.performerService.findById(gallery.performerId);
      if (!performer) {
        return false;
      }

      const telegramChannels = await this.telegramChannelService.getAllChannel(performer._id);


      const file = await this.fileService.findById(photo.fileId);
      if (!file) return false;

      // TODO - get the file thumnail?
      const fileToTweet = file.absolutePath || file.path;

      // change default template
      let template = SettingService.getValueByKey(SETTING_KEYS.TELEGRAM_TWEET_GALLERY_TEMPLATE) || `Check my latest gallery [[GALLERY_NAME]] at https://${process.env.DOMAIN}/performer/[[USERNAME]]`;
      template = template.replaceAll('[[USERNAME]]', performer.username);
      template = template.replaceAll('[[GALLERY_ID]]', gallery?.slug || gallery?._id);
      template = template.replaceAll('[[GALLERY_NAME]]', gallery?.name);
      template = template.replaceAll('[[GALLERY_DESCRIPTION]]', gallery?.description || '');

      // eslint-disable-next-line no-restricted-syntax
      for (const channel of telegramChannels) {
        !gallery.isSale ? await this.telegramService.postPhoto({ chatId: channel.chatId, photo: fileToTweet, template }) :
          await this.telegramService.postMessage({ chatId: channel.chatId, text: `I have upload a photo  with some fee, check it now: ${template}` })
      }

      return true;
    } catch (e) {
      console.log(e);
      return false;

    }
  }

  private async postPublicStream(event: QueueEvent) {
    try {
      const { performer } = event.data;

      const telegramChannels = await this.telegramChannelService.getAllChannel(performer._id);

      // change default template
      let template = SettingService.getValueByKey(SETTING_KEYS.TELEGRAM_TWEET_STREAM_TEMPLATE) || `Join stream with me at https://${process.env.DOMAIN}/performer/[[USERNAME]]`;
      template = `Stream session ${moment(Date.now()).format('LLLL')} - ${template.replaceAll('[[USERNAME]]', performer.username)}`;

      // eslint-disable-next-line no-restricted-syntax
      for (const channel of telegramChannels) {
        await this.telegramService.postMessage({ chatId: channel.chatId, text: template })
      }

      return true;
    } catch (e) {
      console.log(e);
      return false;
    }
  }
}
