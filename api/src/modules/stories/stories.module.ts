import { forwardRef, Module } from '@nestjs/common';
import { Connection } from 'mongoose';
import { MongoDBModule, MONGO_DB_PROVIDER } from 'src/kernel';
import { AuthModule } from '../auth/auth.module';
import { FileModule } from '../file/file.module';
import { PerformerModule } from '../performer/performer.module';
import { STORIES_MODEL_PROVIDER } from './constants';
import { StoriesController } from './stories.controller';
import { schema } from './stories.schema';
import { StoriesService } from './stories.service';

@Module({
  imports: [
    MongoDBModule,
    forwardRef(() => AuthModule),
    FileModule,
    forwardRef(() => PerformerModule)
  ],
  providers: [
    {
      inject: [MONGO_DB_PROVIDER],
      provide: STORIES_MODEL_PROVIDER,
      useFactory: (connection: Connection) => connection.model('stories', schema)
    },
    StoriesService
  ],
  controllers: [
    StoriesController
  ],
  exports: [
    StoriesService
  ]
})
export class StoriesModule {}
