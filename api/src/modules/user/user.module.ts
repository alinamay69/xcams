import { Module, forwardRef } from '@nestjs/common';
import { AgendaModule } from 'src/kernel';
import { userProviders } from './providers';
import {
  UserController,
  AvatarController,
  AdminUserController,
  AdminAvatarController,
  SubAdminController
} from './controllers';
import { UserService, UserSearchService, SubAdminService } from './services';
import { AuthModule } from '../auth/auth.module';
import { UserConnectedListener } from './listeners/user-connected.listener';
import { SettingModule } from '../settings/setting.module';
import { SocketModule } from '../socket/socket.module';
import { PerformerAssetsModule } from '../performer-assets/performer-assets.module';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    forwardRef(() => SettingModule),
    AgendaModule.register(),
    forwardRef(() => SocketModule),
    forwardRef(() => PerformerAssetsModule)
  ],
  providers: [...userProviders, UserService, UserSearchService, UserConnectedListener, SubAdminService],
  controllers: [
    UserController,
    AvatarController,
    AdminUserController,
    AdminAvatarController,
    SubAdminController
  ],
  exports: [...userProviders, UserService, UserSearchService, UserConnectedListener, SubAdminService]
})
export class UserModule {}
