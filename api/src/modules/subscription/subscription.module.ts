import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule, QueueModule } from 'src/kernel';
import { SubscriptionController } from './controllers/subscription.controller';
import { AdminSubscriptionController } from './controllers/admin-subscription.controller';
import { CancelSubscriptionController } from './controllers/cancel-subscription.controller';
import { SubscriptionService } from './services/subscription.service';
import { subscriptionProviders } from './providers/subscription.provider';
import { UserModule } from '../user/user.module';
import { AuthModule } from '../auth/auth.module';
import { PerformerModule } from '../performer/performer.module';
import { OrderSubscriptionListener } from './listeners/order-subscription-update.listener';
import { CancelSubscriptionService } from './services/cancel-subscription.service';
import { SettingModule } from '../settings/setting.module';
import { MailerModule } from '../mailer/mailer.module';
import { PaymentModule } from '../payment/payment.module';
import { SnapchatSubscriptionService } from './services/snapchat-subscription.service';
import { SnapchatSubscriptionController } from './controllers/snapchat-subscription.controller';
import { AdminSnapchatSubscriptionController } from './controllers/admin-snapchat-subscription.controller';
import { OrderSnapchatSubscriptionListener } from './listeners/order-snapchat-subscription-update.listener';

@Module({
  imports: [
    QueueModule.forRoot(),
    MongoDBModule,
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => SettingModule),
    forwardRef(() => MailerModule),
    forwardRef(() => PaymentModule)
  ],
  providers: [...subscriptionProviders, SubscriptionService, CancelSubscriptionService, OrderSubscriptionListener, OrderSnapchatSubscriptionListener, SnapchatSubscriptionService],
  controllers: [
    SubscriptionController,
    CancelSubscriptionController,
    AdminSubscriptionController,
    SnapchatSubscriptionController,
    AdminSnapchatSubscriptionController
  ],
  exports: [...subscriptionProviders, SubscriptionService, CancelSubscriptionService, SnapchatSubscriptionService]
})
export class SubscriptionModule { }
