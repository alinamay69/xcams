import { AuthModule } from 'src/modules/auth/auth.module';
import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule, QueueModule } from 'src/kernel';
import { ReportCategoryController } from './controllers';
import { ReportCategoryService } from './services';
import { reportCategoryProviders } from './providers';

@Module({
  imports: [
    QueueModule.forRoot(),
    MongoDBModule,
    forwardRef(() => AuthModule)
  ],
  providers: [...reportCategoryProviders, ReportCategoryService],
  controllers: [ReportCategoryController],
  exports: [ReportCategoryService]
})
export class ReportCategoryModule { }
