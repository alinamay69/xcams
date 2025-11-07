import { Module, forwardRef } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { AuthModule } from '../auth/auth.module';
import { PerformerModule } from '../performer/performer.module';
import { PurchasedItemModule } from '../purchased-item/purchased-item.module';
import { SettingModule } from '../settings/setting.module';
import { AdminEarningController, StudioEarningController, PerformerEarningController } from './controllers';
import { EarningService } from './services/earning.service';
import { earningProviders } from './providers/earning.provider';
import { TransactionEarningListener } from './listeners/earning.listener';
import { StudioModule } from '../studio/studio.module';
import { PaymentModule } from '../payment/payment.module';
import { SubscriptionModule } from '../subscription/subscription.module';

@Module({
  imports: [
    StudioModule,
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => PurchasedItemModule),
    forwardRef(() => SettingModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => SubscriptionModule)
  ],
  providers: [...earningProviders, EarningService, TransactionEarningListener],
  controllers: [
    StudioEarningController,
    AdminEarningController,
    PerformerEarningController
  ],
  exports: [...earningProviders, EarningService, TransactionEarningListener]
})
export class EarningModule {}
