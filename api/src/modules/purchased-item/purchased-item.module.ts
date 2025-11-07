import { Module, forwardRef } from '@nestjs/common';
import { StudioModule } from 'src/modules/studio/studio.module';
import { MessageModule } from 'src/modules/message/message.module';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { PerformerModule } from '../performer/performer.module';
import { PerformerAssetsModule } from '../performer-assets/performer-assets.module';
import { paymentTokenProviders } from './providers';
import { SettingModule } from '../settings/setting.module';
import {
  PurchaseItemService,
  PurchasedItemSearchService,
  PaymentTokenService
} from './services';
import {
  PaymentTokenController,
  PaymentTokenSearchController,
  MemberPaymentToken
} from './controllers';
import { TokenPackageModule } from '../token-package/token-package.module';
import { PaymentTokenListener } from './listeners';
import { SocketModule } from '../socket/socket.module';
import { StatisticModule } from '../statistic/statistic.module';
import { GiftModule } from '../gift/gift.module';
import { CrowdfundingModule } from "../crowdfunding/crowdfunding.module";
import { PerformerScheduleModule } from '../performer-schedule/performer-schedule.module';
import { PaymentModule } from '../payment/payment.module';
import { EarningModule } from '../earning/earning.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { AuctionModule } from '../auction/auction.module';
import { StreamModule } from '../stream/stream.module';

@Module({
  imports: [
    // inject user module because we request guard from auth, need to check and fix dependencies if not needed later
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => SettingModule),
    forwardRef(() => PerformerAssetsModule),
    forwardRef(() => TokenPackageModule),
    forwardRef(() => SocketModule),
    forwardRef(() => StudioModule),
    forwardRef(() => MessageModule),
    forwardRef(() => StatisticModule),
    forwardRef(() => GiftModule),
    forwardRef(() => CrowdfundingModule),
    forwardRef(() => PerformerScheduleModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => EarningModule),
    forwardRef(() => SubscriptionModule),
    forwardRef(() => AuctionModule),
    forwardRef(() => StreamModule)
  ],
  providers: [
    ...paymentTokenProviders,
    PurchaseItemService,
    PurchasedItemSearchService,
    PaymentTokenListener,
    PaymentTokenService
  ],
  controllers: [
    PaymentTokenController,
    PaymentTokenSearchController,
    MemberPaymentToken
  ],
  exports: [
    PurchaseItemService,
    PurchasedItemSearchService,
    PaymentTokenService
  ]
})
export class PurchasedItemModule { }
