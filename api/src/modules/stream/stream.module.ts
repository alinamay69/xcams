import { MiddlewareConsumer, Module, NestModule, RequestMethod, forwardRef } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import * as https from 'https';
import { RequestLoggerMiddleware } from 'src/kernel/logger/request-log.middleware';
import { assetsProviders } from './providers/stream.provider';
import { PerformerModule } from '../performer/performer.module';
import { AuthModule } from '../auth/auth.module';
import {
  StreamService, CategoryService, CategorySearchService, StreamGoalsServide,
  RequestService, AntMediaService, StreamPeekInService
} from './services';
import { AdminCategoryController, CategoryController, StreamController, StreamGoalsController, StreamPeekInController, StreamWekhookController } from './controllers';


import { UserModule } from '../user/user.module';
import { MessageModule } from '../message/message.module';
import { SocketModule } from '../socket/socket.module';
import { StreamConversationWsGateway, PrivateStreamWsGateway, PublicStreamWsGateway } from './gateways';
import { StreamConnectListener, StreamGoalListener } from './listeners';
import { SettingModule } from '../settings/setting.module';
import { streamCategoryProviders } from './providers/category.provider';
import { PurchasedItemModule } from '../purchased-item/purchased-item.module';

const agent = new https.Agent({
  rejectUnauthorized: false
});

@Module({
  imports: [
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 5,
      httpsAgent: agent
    }),
    forwardRef(() => UserModule),
    forwardRef(() => SettingModule),
    forwardRef(() => SocketModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => MessageModule),
    forwardRef(() => PurchasedItemModule)
  ],
  providers: [
    ...assetsProviders,
    ...streamCategoryProviders,
    StreamService,
    RequestService,
    CategoryService,
    CategorySearchService,
    StreamConnectListener,
    StreamConversationWsGateway,
    PrivateStreamWsGateway,
    PublicStreamWsGateway,
    StreamGoalListener,
    StreamGoalsServide,
    AntMediaService,
    StreamPeekInService

  ],
  controllers: [
    StreamController,
    CategoryController,
    AdminCategoryController,
    StreamGoalsController,
    StreamWekhookController,
    StreamPeekInController
  ],
  exports: [StreamService,
    StreamGoalsServide,
    StreamPeekInService,
    ...assetsProviders]
})
export class StreamModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestLoggerMiddleware)
      // .forRoutes({ path: '/streaming/*/callback', method: RequestMethod.ALL });
      .forRoutes({ path: '/streaming/antmedia/callback', method: RequestMethod.ALL });
  }
}
