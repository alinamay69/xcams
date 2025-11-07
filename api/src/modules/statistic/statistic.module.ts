import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
import { HttpModule } from '@nestjs/axios';
import {
  PerformerStatisticService,
  StatisticService
} from './services';
import {
  AdminStatisticController,
  PerformerStatisticController
} from './controllers';
import { AuthModule } from '../auth/auth.module';
import { PerformerAssetsModule } from '../performer-assets/performer-assets.module';
import { PerformerModule } from '../performer/performer.module';
import { UserModule } from '../user/user.module';
import { EarningModule } from '../earning/earning.module';
import { PaymentModule } from '../payment/payment.module';
import { StudioModule } from '../studio/studio.module';
import { providers } from './providers';
import {
  UpdatePerformerVideoStatsListener,
  UpdatePerformerStreamTimeStatsListener,
  UpdatePerformerEarningStatsListener,
  PerformerAssetsStatsListener,
  PerformerPurchasedItemStatsListener
} from './listeners';
import { FavouriteModule } from '../favourite/favourite.module';
import { StreamModule } from '../stream/stream.module';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5
    }),
    MongoDBModule,
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => PerformerAssetsModule),
    forwardRef(() => EarningModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => StudioModule),
    forwardRef(() => EarningModule),
    forwardRef(() => FavouriteModule),
    forwardRef(() => StreamModule)
  ],
  providers: [
    ...providers,
    PerformerStatisticService,
    StatisticService,
    UpdatePerformerVideoStatsListener,
    UpdatePerformerStreamTimeStatsListener,
    UpdatePerformerEarningStatsListener,
    PerformerAssetsStatsListener,
    PerformerPurchasedItemStatsListener
  ],
  controllers: [
    AdminStatisticController,
    PerformerStatisticController
  ],
  exports: [...providers, StatisticService, PerformerStatisticService]
})
export class StatisticModule { }
