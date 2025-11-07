import { Module, forwardRef, Global } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MailerService } from './services';
import { MailerController } from './controllers/mail.controller';
import { emailTemplateProviders } from './providers';

@Global()
@Module({
  imports: [
    forwardRef(() => AuthModule)
  ],
  providers: [MailerService, ...emailTemplateProviders],
  controllers: [MailerController],
  exports: [MailerService]
})
export class MailerModule {}
