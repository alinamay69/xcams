import { Module, forwardRef } from '@nestjs/common';
import { authProviders } from './providers/auth.provider';
import { UserModule } from '../user/user.module';
import { AuthService, TwoFactorAuthenticationService , NextAuthAccountService, VerificationService } from './services';
import { AuthGuard, RoleGuard } from './guards';
import { RegisterController } from './controllers/register.controller';
import { LoginController } from './controllers/login.controller';
import { PasswordController } from './controllers/password.controller';

// performer
import { PerformerRegisterController } from './controllers/performer-register.controller';
import { PerformerModule } from '../performer/performer.module';
import { PerformerLoginController } from './controllers/performer-login.controller';
import { StudioRegisterController } from './controllers/studio-register.controller';
import { StudioLoginController } from './controllers/studio-login.controller';
import { StudioModule } from '../studio/studio.module';
import { VerifycationController } from './controllers/verification.controller';
import { SettingModule } from '../settings/setting.module';
import { TwoFactorAuthenticationController } from './controllers/two-factor-authentication.controller';
import { NextAuthAccountController } from './controllers/next-auth-account.controller';

@Module({
  imports: [
    forwardRef(() => PerformerModule),
    forwardRef(() => UserModule),
    forwardRef(() => SettingModule),
    StudioModule
  ],
  providers: [
    ...authProviders,
    AuthService,
    VerificationService,
    AuthGuard,
    RoleGuard,
    TwoFactorAuthenticationService,
    NextAuthAccountService
  ],
  controllers: [
    RegisterController,
    LoginController,
    PasswordController,
    PerformerRegisterController,
    PerformerLoginController,
    StudioRegisterController,
    StudioLoginController,
    VerifycationController,
    TwoFactorAuthenticationController,
    NextAuthAccountController
  ],
  exports: [
    ...authProviders,
    AuthService,
    VerificationService,
    AuthGuard,
    RoleGuard,
    TwoFactorAuthenticationService
  ]
})
export class AuthModule {}
