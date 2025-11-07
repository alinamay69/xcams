/* eslint-disable no-param-reassign */
import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  Get,
  Query
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { ModelTranslationService } from 'src/modules/i18n/services';
import { MenuService, SettingService } from '../services';
import { MenuDto } from '../dtos';

@Injectable()
@Controller('menus')
export class MenuController {
  constructor(
    private readonly menuService: MenuService,
    private readonly modelTranslationService: ModelTranslationService,
    private readonly settingService: SettingService
  ) {}

  @Get('/')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async all(
    @Query('locale') locale: string
  ): Promise<DataResponse<Partial<MenuDto>[]>> {
    const data = await this.menuService.getAllActiveMenus();
    if (locale) {
      const translations = await this.modelTranslationService.getSettingsTranslation(locale);
      translations.forEach((translation: any) => {
        const obj = translation.toObject();
        data[obj.key] = obj.value;
      });
        // overwrite menu
      const menus = await this.settingService.getPublicMenus();
      if (menus.length) {
        const menuIds = menus.map((m) => m._id);
        const menuTrans = await this.modelTranslationService.getListByIds({
          locale,
          sourceIds: menuIds
        });

        (data || []).forEach((menu) => {
          const found = menuTrans.find((m) => m.sourceId?.toString() === menu._id?.toString());
          if (found) {
            const obj = found.toObject() as any;
            menu.title = obj.title || obj.value || obj.title;
          }
        });
      }
    }
    return DataResponse.ok(data);
  }
}
