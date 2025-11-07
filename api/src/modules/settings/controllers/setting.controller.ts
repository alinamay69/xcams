/* eslint-disable no-param-reassign */
import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Get,
  Param,
  Body,
  Post,
  Query
} from '@nestjs/common';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { PerformerCommissionService } from 'src/modules/performer/services';
import {
  PerformerCommissionDto,
  PerformerDto
} from 'src/modules/performer/dtos';
import { IStudio } from 'src/modules/studio/dtos';
import { ModelTranslationService } from 'src/modules/i18n/services';
import { SettingService } from '../services';

@Injectable()
@Controller('settings')
export class SettingController {
  constructor(
    private readonly settingService: SettingService,
    private readonly performerCommission: PerformerCommissionService,
    private readonly modelTranslationService: ModelTranslationService
  ) { }

  @Get('/public')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getPublicSettings(
    @Query('locale') locale: string
  ): Promise<DataResponse<Record<string, any>>> {
    const data = await this.settingService.getAutoloadPublicSettingsForUser();
    if (locale) {
      const translations = await this.modelTranslationService.getSettingsTranslation(locale);
      translations.forEach((translation: any) => {
        const obj = translation.toObject();
        data[obj.key] = obj.value;
      });
    }
    return DataResponse.ok(data);
  }

  @Get('/keys/:key')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getPublicValueByKey(
    @Param('key') key: string,
    @Query('locale') locale: string
  ): Promise<DataResponse<Record<string, any>>> {
    const data = await this.settingService.getPublicValueByKey(key);
    if (locale) {
      const translations = await this.modelTranslationService.getSettingsKeysTranslation(locale, [key]);
      translations.forEach((translation: any) => {
        const obj = translation.toObject();
        data[obj.key] = obj.value;
      });
    }
    return DataResponse.ok(data);
  }

  @Post('/keys')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getPublicValueByKeys(
    @Body('keys') keys: string[],
    @Query('locale') locale: string
  ): Promise<DataResponse<Record<string, any>>> {
    if (!Array.isArray(keys)) return null;
    const data = await this.settingService.getPublicValueByKeys(keys);
    if (locale) {
      const translations = await this.modelTranslationService.getSettingsKeysTranslation(locale, keys);
      translations.forEach((translation: any) => {
        const obj = translation.toObject();
        data[obj.key] = obj.value;
      });
    }
    return DataResponse.ok(data);
  }

  @Get('/performer/commission')
  @Roles('performer')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getPerformerCommission(
    @CurrentUser() performer: PerformerDto
  ): Promise<DataResponse<any>> {
    const defaultCommission = await this.settingService.getKeyValue(SETTING_KEYS.PERFORMER_COMMISSION);
    const defaultSnapchatCommission = await this.settingService.getKeyValue(SETTING_KEYS.SNAPCHAT_COMMISSION);
    const defaultAuctionVideoSaleCommission = await this.settingService.getKeyValue(SETTING_KEYS.AUCTION_VIDEO_SALE_COMMISSION);
    const defaultAuctionGallerySaleCommission = await this.settingService.getKeyValue(SETTING_KEYS.AUCTION_GALLERY_SALE_COMMISSION);

    const performerCommission = await this.performerCommission.findOne({ performerId: performer._id });
    if (performerCommission) {
      return DataResponse.ok({
        auctionVideoSaleCommission: defaultAuctionVideoSaleCommission || defaultCommission,
        auctionGallerySaleCommission: defaultAuctionGallerySaleCommission || defaultCommission,
        ...new PerformerCommissionDto(performerCommission)
      });
    }

    return DataResponse.ok({
      albumCommission: defaultCommission,
      groupCallCommission: defaultCommission,
      memberCommission: defaultCommission,
      privateCallCommission: defaultCommission,
      productCommission: defaultCommission,
      studioCommission: defaultCommission,
      tipCommission: defaultCommission,
      videoCommission: defaultCommission,
      eventPassCommission: defaultCommission,
      snapchatCommission: defaultSnapchatCommission,
      customVideoCommission: defaultCommission,
      auctionVideoCommission: defaultCommission,
      auctionGalleryCommission: defaultCommission,
      auctionProductCommission: defaultCommission,
      messageCommission: defaultCommission
    });
  }

  @Get('/studio/commission')
  @Roles('studio')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getStudioCommission(
    @CurrentUser() studio: IStudio
  ): Promise<DataResponse<any>> {
    const defaultCommission = await this.settingService.getKeyValue(
      SETTING_KEYS.STUDIO_COMMISSION
    );
    return DataResponse.ok(
      typeof studio.commission === 'number'
        ? studio.commission
        : defaultCommission
    );
  }
}
