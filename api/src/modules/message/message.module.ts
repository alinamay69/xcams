import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { PerformerModule } from '../performer/performer.module';
import {
  conversationProviders,
  messageProviders,
  notificationMessageProviders
} from './providers';
import { SocketModule } from '../socket/socket.module';
import { MessageListener, StreamMessageListener } from './listeners';
import {
  ConversationService,
  MessageService,
  NotificationMessageService
} from './services';
import { ConversationController } from './controllers/conversation.controller';
import { MessageController } from './controllers/message.controller';
import { FavouriteModule } from '../favourite/favourite.module';
import { StreamModule } from '../stream/stream.module';
import { CommunityChatController } from './controllers/community-chat.controller';
import { CommunityChatService } from './services/community-chat.service';
import { SettingModule } from '../settings/setting.module';
import { PurchasedItemModule } from '../purchased-item/purchased-item.module';
import { FileModule } from '../file/file.module';

@Module({
  imports: [
    // inject user module because we request guard from auth, need to check and fix dependencies if not needed later
    forwardRef(() => UserModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => AuthModule),
    forwardRef(() => SocketModule),
    forwardRef(() => FavouriteModule),
    forwardRef(() => StreamModule),
    forwardRef(() => SettingModule),
    forwardRef(() => PurchasedItemModule),
    forwardRef(() => FileModule)
  ],
  providers: [
    ...messageProviders,
    ...conversationProviders,
    ...notificationMessageProviders,
    ConversationService,
    MessageService,
    NotificationMessageService,
    MessageListener,
    StreamMessageListener,
    CommunityChatService
  ],
  controllers: [
    ConversationController,
    MessageController,
    CommunityChatController
  ],
  exports: [
    ConversationService,
    MessageService,
    CommunityChatService
  ]
})
export class MessageModule {}
