import { Module, forwardRef } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { telegramProviders } from "./providers";
import { TelegramService } from "./services/telegram.service";
import { SettingModule } from "../settings/setting.module";
import { TelegramChannelService } from "./services/channel.service";
import { TelegramChannelController } from "./controllers/channel.controller";
import { TelegramPostToChannelListener } from "./services/telegram-listener.service";
import { PerformerModule } from "../performer/performer.module";
import { PerformerAssetsModule } from "../performer-assets/performer-assets.module";

@Module({
  imports: [
    forwardRef(() => AuthModule),
    forwardRef(() => SettingModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => PerformerAssetsModule)
  ],
  providers: [
    ...telegramProviders,
    TelegramChannelService,
    TelegramService,
    TelegramPostToChannelListener
  ],
  controllers: [
    TelegramChannelController
  ],
  exports: [
    TelegramService
  ]
})

export class TelegramModule {}