import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { CrowdfundingController } from "./controllers";
import { CrowdfundingService } from "./services";
import { crowdfundingProvider } from "./providers";
import { PerformerModule } from "../performer/performer.module";

@Module({
  imports: [
    // inject user module because we request guard from auth, need to check and fix dependencies if not needed later
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule)
  ],
  providers: [...crowdfundingProvider, CrowdfundingService],
  controllers: [
    CrowdfundingController
  ],
  exports: [...crowdfundingProvider, CrowdfundingService]
})
export class CrowdfundingModule {}
