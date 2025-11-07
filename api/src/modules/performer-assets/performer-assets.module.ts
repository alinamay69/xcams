import { Module, forwardRef } from '@nestjs/common';
import { PurchasedItemModule } from 'src/modules/purchased-item/purchased-item.module';
import { AuthModule } from '../auth/auth.module';
import { assetsProviders } from './providers';
import { UserModule } from '../user/user.module';
import { VideoService } from './services/video.service';
import { AdminPerformerVideosController } from './controllers/admin-video.controller';
import { PerformerModule } from '../performer/performer.module';
import { VideoSearchService } from './services/video-search.service';
import { GalleryService } from './services/gallery.service';
import { AdminPerformerGalleryController } from './controllers/admin-gallery.controller';
import { PhotoService } from './services/photo.service';
import { AdminPerformerPhotoController } from './controllers/admin-photo.controller';
import { PhotoSearchService } from './services/photo-search.service';
import { ProductSearchService } from './services/product-search.service';
import { ProductService } from './services/product.service';
import { AdminPerformerProductsController } from './controllers/admin-product.controller';
import { PerformerProductController } from './controllers/performer-product.controller';
import { PerformerVideosController } from './controllers/performer-video.controller';
import { UserProductsController } from './controllers/user-product.controller';
import { UserVideosController } from './controllers/user-video.controller';
import { UserPhotosController } from './controllers/user-photo.controller';
import { PerformerPhotoController } from './controllers/performer-photo.controller';
import { PerformerGalleryController } from './controllers/performer-gallery.controller';
import { StockProductListener, PerformerAssetsListener } from './listeners';
import { UserGalleryController } from './controllers/user-gallery.controller';
import { MailerModule } from '../mailer/mailer.module';
import { ReactionAssetsListener } from './listeners/reaction.listener';
import { ReactionModule } from '../reaction/reaction.module';
import { CommentAssetsListener } from './listeners/comment.listener';
import { CommentModule } from '../comment/comment.module';
import { SettingModule } from '../settings/setting.module';
import { AdminPerformerReelsController } from './controllers/admin-reel.controller';
import { PerformerReelsController } from './controllers/performer-reel.controller';
import { UserReelsController } from './controllers/user-reel.controller';
import { PaymentModule } from '../payment/payment.module';
import { SubscriptionModule } from '../subscription/subscription.module';

@Module({
  imports: [
    // inject user module because we request guard from auth, need to check and fix dependencies if not needed later
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => PurchasedItemModule),
    forwardRef(() => MailerModule),
    forwardRef(() => ReactionModule),
    forwardRef(() => CommentModule),
    forwardRef(() => SettingModule),
    forwardRef(() => PurchasedItemModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => SubscriptionModule)
  ],
  providers: [
    ...assetsProviders,
    VideoService,
    VideoSearchService,
    GalleryService,
    PhotoService,
    PhotoSearchService,
    ProductService,
    ProductSearchService,
    StockProductListener,
    PerformerAssetsListener,
    ReactionAssetsListener,
    CommentAssetsListener
  ],
  controllers: [
    AdminPerformerVideosController,
    AdminPerformerGalleryController,
    AdminPerformerPhotoController,
    AdminPerformerProductsController,
    PerformerProductController,
    PerformerVideosController,
    PerformerPhotoController,
    PerformerGalleryController,
    UserProductsController,
    UserVideosController,
    UserPhotosController,
    UserGalleryController,
    AdminPerformerReelsController,
    PerformerReelsController,
    UserReelsController
  ],
  exports: [
    ...assetsProviders,
    VideoService,
    VideoSearchService,
    GalleryService,
    PhotoService,
    PhotoSearchService,
    ProductService,
    ProductSearchService
  ]
})
export class PerformerAssetsModule {}
