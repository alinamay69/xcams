import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { postProviders } from './providers';
import { PostService, CategoryService, PostSearchService } from './services';
import {
  PostController,
  AdminCategoryController,
  AdminPostController
} from './controllers';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    // inject user module because we request guard from auth, need to check and fix dependencies if not needed later
    UserModule,
    forwardRef(() => AuthModule)
  ],
  providers: [
    ...postProviders,
    PostService,
    CategoryService,
    PostSearchService
  ],
  controllers: [
    PostController,
    AdminCategoryController,
    AdminPostController
  ],
  exports: [PostService, CategoryService, PostSearchService]
})
export class PostModule {}
