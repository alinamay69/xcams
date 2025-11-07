import { Module, forwardRef } from "@nestjs/common";
import { giftProvider } from "./providers";
import { GiftService } from "./services/gift.service";
import { GiftController } from "./controllers/gift.controller";
import { AuthModule } from "../auth/auth.module";
import { UserModule } from "../user/user.module";
import { PerformerModule } from "../performer/performer.module";

@Module({
  imports: [
    forwardRef(() => AuthModule),
    forwardRef(() => UserModule),
    forwardRef(() => PerformerModule),
  ],
  providers: [
    ...giftProvider,
    GiftService
  ],
  controllers: [
    GiftController
  ],
  exports: [
    GiftService
  ]
})

export class GiftModule {}