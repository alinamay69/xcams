import { Module, forwardRef } from '@nestjs/common';
import { PerformerModule } from 'src/modules/performer/performer.module';
import { menuProviders, settingProviders } from './providers';
import { MenuService, SettingService } from './services';
import { AuthModule } from '../auth/auth.module';
import { 
  MenuController ,
  SettingController,
  SettingFileUploadController,
  AdminSettingController,
  AdminMenuController
} from './controllers';

@Module({
  imports: [
    forwardRef(() => PerformerModule),
    forwardRef(() => AuthModule)
  ],
  providers: [
    ...settingProviders, 
    SettingService,
    ...menuProviders,
    MenuService
  ],
  controllers: [
    SettingFileUploadController,
    AdminSettingController,
    AdminMenuController,
    SettingController,
    MenuController
  ],
  exports: [
    ...settingProviders, 
    SettingService,
    MenuService
  ]
})
export class SettingModule {
  constructor(private settingService: SettingService) {
    this.settingService.syncCache();
  }
}
