import { Module, forwardRef } from '@nestjs/common';
import { AgendaModule, MongoDBModule, QueueModule } from 'src/kernel';
import { AuthModule } from '../auth/auth.module';
import { FileModule } from '../file/file.module';
import { MailerModule } from '../mailer/mailer.module';
import { PaymentModule } from '../payment/payment.module';
import { PerformerAssetsModule } from '../performer-assets/performer-assets.module';
import { PerformerModule } from '../performer/performer.module';
import { UserModule } from '../user/user.module';
import { BiddingGalleryController, BiddingProductController, BiddingVideoController } from './controllers';
import {
  AuctionGalleryEndedListener,
  AuctionProductEndedListener,
  AuctionVideoEndedListener,
  UpdateStatusBiddingGalleryListener,
  UpdateStatusBiddingProductListener,
  UpdateStatusBiddingVideoListener
} from './listeners';
import { BiddingGalleryService, BiddingProductService, BiddingVideoService } from './services';
import { PurchasedItemModule } from '../purchased-item/purchased-item.module';
import { biddingVideoProviders } from './providers/bidding-video.provider';
import { biddingGalleryProviders } from './providers/bidding-gallery.provider';
import { biddingProductProviders } from './providers/bidding-product.provider';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    QueueModule.forRoot(),
    MongoDBModule,
    AgendaModule.register(),
    FileModule,
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => PerformerAssetsModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => MailerModule),
    forwardRef(() => PurchasedItemModule),
    forwardRef(() => NotificationModule)
  ],
  providers: [
    ...biddingVideoProviders,
    ...biddingGalleryProviders,
    ...biddingProductProviders,
    BiddingVideoService,
    BiddingGalleryService,
    BiddingProductService,
    UpdateStatusBiddingVideoListener,
    UpdateStatusBiddingGalleryListener,
    UpdateStatusBiddingProductListener,
    AuctionVideoEndedListener,
    AuctionGalleryEndedListener,
    AuctionProductEndedListener
  ],
  controllers: [BiddingVideoController, BiddingGalleryController, BiddingProductController
  ],
  exports: [BiddingVideoService, BiddingGalleryService, BiddingProductService, ...biddingGalleryProviders]
})
export class AuctionModule {}
