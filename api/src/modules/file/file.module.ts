import { Global, Module } from '@nestjs/common';
import { FileController } from './controllers/file.controller';
import { fileProviders } from './providers';
import { FileService, VideoFileService } from './services';
import { ImageService } from './services/image.service';

@Global()
@Module({
  providers: [...fileProviders, FileService, ImageService, VideoFileService],
  controllers: [FileController],
  exports: [...fileProviders, FileService, ImageService, VideoFileService]
})
export class FileModule {}
