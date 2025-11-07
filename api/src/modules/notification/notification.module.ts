import { Module, forwardRef } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { notificationProviders } from './providers/notification.provider';
import { NotificationController } from './controllers/notification.controller';
import { NotificationService } from './services/notification.service';
import { AuthModule } from '../auth/auth.module';
import { NotificationListener } from './linteners/notification.listener';
import { PushNotificationController, PushNotificationTokenController } from './constrollers';
import { PushNotificationService, PushNotificationTokenService } from './services';
import { PerformerAssetsModule } from '../performer-assets/performer-assets.module';
import { AuctionModule } from '../auction/auction.module';
import { MailerModule } from '../mailer/mailer.module';
import { AuctionVideoNotificationListener } from './linteners/auction-video-create-notification.listener';
import { AuctionVideoEndedNotificationListener } from './linteners/auction-video-ended-notification-listenter';
import { NewBiddingVideoNotificationListener } from './linteners/bidding-video-listenter';
import { PerformerModule } from '../performer/performer.module';
import { AuctionGalleryEndedNotificationListener, AuctionGalleryNotificationListener, NewBiddingGalleryNotificationListener } from './linteners';
import { BiddingGalleryService } from '../auction/services/bidding-gallery.service';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    forwardRef(() => UserModule),
    forwardRef(() => PerformerAssetsModule),
    forwardRef(() => AuctionModule),
    forwardRef(() => MailerModule),
    forwardRef(() => PerformerModule)
  ],
  providers: [...notificationProviders, 
    NotificationService, 
    NotificationListener, 
    PushNotificationService, 
    PushNotificationTokenService,
    NewBiddingVideoNotificationListener,
    AuctionVideoEndedNotificationListener,
    AuctionVideoNotificationListener,
    NewBiddingGalleryNotificationListener,
    AuctionGalleryEndedNotificationListener,
    AuctionGalleryNotificationListener,
    BiddingGalleryService
  ],

  controllers: [
    NotificationController,
    PushNotificationController, PushNotificationTokenController
  ],
  exports: [...notificationProviders, NotificationService, NotificationListener]
})
export class NotificationModule {}
