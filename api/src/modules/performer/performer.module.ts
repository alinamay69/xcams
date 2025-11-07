import { Module, forwardRef } from '@nestjs/common';
import { SettingModule } from 'src/modules/settings/setting.module';
import { MessageModule } from 'src/modules/message/message.module';
import { ConfigService } from 'nestjs-config';
import { RedisModule } from '@liaoliaots/nestjs-redis';
import { AuthModule } from '../auth/auth.module';
import { performerProviders } from './providers';
import {
  CategoryService,
  CategorySearchService,
  PerformerService,
  PerformerSearchService,
  PerformerCommissionService,
  PerformerBlockSettingService,
  PerformerCacheService
} from './services';
import {
  CategoryController,
  AdminCategoryController,
  AdminPerformerController,
  PerformerController,
  AdminPerformerCommissionController
} from './controllers';
import { UserModule } from '../user/user.module';
import {
  PerformerAssetsListener,
  PerformerConnectedListener,
  PerformerFavoriteListener,
  BlockUserListener,
  PerformerListener
} from './listeners';
import { StreamModule } from '../stream/stream.module';
import { FavouriteModule } from '../favourite/favourite.module';
import { SocketModule } from '../socket/socket.module';
import { StudioModule } from '../studio/studio.module';
import { PerformerTask } from './tasks/performer.task';
import { SubscriptionModule } from '../subscription/subscription.module';

@Module({
  imports: [
    RedisModule.forRootAsync({
      // TODO - load config for redis socket
      useFactory: (configService: ConfigService) => ({
        config: configService.get('redis')
      }),
      // useFactory: async (configService: ConfigService) => configService.get('redis'),
      inject: [ConfigService]
    }),
    forwardRef(() => AuthModule),
    forwardRef(() => UserModule),
    forwardRef(() => FavouriteModule),
    forwardRef(() => SettingModule),
    forwardRef(() => AuthModule),
    forwardRef(() => StreamModule),
    forwardRef(() => SocketModule),
    forwardRef(() => StudioModule),
    forwardRef(() => SubscriptionModule),
    MessageModule
  ],
  providers: [
    ...performerProviders,
    CategoryService,
    CategorySearchService,
    PerformerService,
    PerformerSearchService,
    PerformerAssetsListener,
    PerformerConnectedListener,
    PerformerFavoriteListener,
    BlockUserListener,
    PerformerCommissionService,
    PerformerBlockSettingService,
    PerformerListener,
    PerformerTask,
    PerformerCacheService
  ],
  controllers: [
    CategoryController,
    AdminCategoryController,
    AdminPerformerController,
    PerformerController,
    AdminPerformerCommissionController
  ],
  exports: [
    ...performerProviders,
    CategoryService,
    PerformerService,
    PerformerCommissionService,
    PerformerSearchService,
    PerformerBlockSettingService,
    PerformerCacheService
  ]
})
export class PerformerModule {}
