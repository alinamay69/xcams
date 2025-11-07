import { forwardRef, Module } from "@nestjs/common";
import { PerformerModule } from "../performer/performer.module";
import { customVideoProvider } from "./providers";
import { CustomVideoController } from "./controllers/custom-video.controller";
import { CustomVideoService } from "./services/custom-video.service";
import { AuthModule } from "../auth/auth.module";
import { UserModule } from "../user/user.module";
import { UserCustomVideoRequestService } from "./services/user-custom-video-request.service";
import { UserCustomVideoRequestController } from "./controllers/user-custom-video-request.controller";
import { FileModule } from "../file/file.module";
import { PerformerAssetsModule } from "../performer-assets/performer-assets.module";
import { PurchasedItemModule } from "../purchased-item/purchased-item.module";

@Module({
  imports: [
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => UserModule),
    forwardRef(() => FileModule),
    forwardRef(() => PerformerAssetsModule),
    forwardRef(() => PurchasedItemModule)
  ],
  providers: [...customVideoProvider, CustomVideoService, UserCustomVideoRequestService],
  controllers: [CustomVideoController, UserCustomVideoRequestController],
  exports: [CustomVideoService, UserCustomVideoRequestService]
})
export class CustomVideoModule {}