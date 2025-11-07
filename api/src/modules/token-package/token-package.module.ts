import { Module, forwardRef } from '@nestjs/common';
import { assetsProviders } from './providers';
import { AuthModule } from '../auth/auth.module';
import { TokenPackageSearchService, TokenPackageService } from './services';
import {
  TokenPackageController,
  AdminTokenPackageController
} from './controllers';

@Module({
  imports: [
    forwardRef(() => AuthModule)
  ],
  providers: [
    ...assetsProviders,
    TokenPackageService,
    TokenPackageSearchService
  ],
  controllers: [AdminTokenPackageController, TokenPackageController],
  exports: [TokenPackageService, TokenPackageSearchService]
})
export class TokenPackageModule {}
