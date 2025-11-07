import {
  Controller,
  Injectable,
  UseGuards,
  Body,
  Post,
  HttpCode,
  HttpStatus,
  Request,
  Get,
  Param,
  Query,
  UseInterceptors,
  Delete,
  Put
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, getConfig } from 'src/kernel';
import { MultiFileUploadInterceptor, FilesUploaded } from 'src/modules/file';
import { PerformerDto } from 'src/modules/performer/dtos';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { VideoCreatePayload } from '../payloads/video-create.payload';
import { VideoService } from '../services/video.service';
import { VideoSearchRequest, VideoUpdatePayload } from '../payloads';
import { VideoSearchService } from '../services/video-search.service';

@Injectable()
@Controller('performer/performer-assets/reels')
export class PerformerReelsController {
  constructor(
    private readonly videoService: VideoService,
    private readonly videoSearchService: VideoSearchService
  ) { }

  @Post('/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UseInterceptors(
    // TODO - check and support multiple files!!!
    MultiFileUploadInterceptor(
      [
        {
          type: 'performer-reel',
          fieldName: 'video',
          options: {
            destination: getConfig('file').videoDir
          }
        },
        {
          type: 'performer-reel-teaser',
          fieldName: 'teaser',
          options: {
            destination: getConfig('file').videoDir
          }
        },
        {
          type: 'performer-reel-thumbnail',
          fieldName: 'thumbnail',
          options: {
            destination: getConfig('file').imageDir,
            generateThumbnail: true,
            thumbnailSize: getConfig('image').videoThumbnail
          }
        }
      ],
      {}
    )
  )
  async uploadVideo(
    @FilesUploaded() files: Record<string, any>,
    @Body() body: VideoCreatePayload,
    @CurrentUser() uploader: PerformerDto
  ): Promise<any> {
    const payload = body;
    payload.type = 'reel';
    const resp = await this.videoService.create(
      files.video,
      files.teaser,
      files.thumbnail,
      payload,
      uploader
    );
    return DataResponse.ok(resp);
  }

  @Get('/:id/view')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  async details(
    @Param('id') id: string,
    @Request() req: any
  ) {
    const jwToken = req.jwToken || null;
    const details = await this.videoService.getDetails(id, jwToken);
    return DataResponse.ok(details);
  }

  @Get('/search')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  async search(
    @Query() req: VideoSearchRequest,
    @CurrentUser() uploader: PerformerDto,
    @Request() request: any
  ) {
    const query = req;
    query.type = 'reel';
    const resp = await this.videoSearchService.performerSearch(query, uploader, request.jwToken);
    return DataResponse.ok(resp);
  }

  @Put('/edit/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UseInterceptors(
    // TODO - check and support multiple files!!!
    MultiFileUploadInterceptor(
      [
        {
          type: 'performer-reel',
          fieldName: 'video',
          options: {
            destination: getConfig('file').videoProtectedDir
          }
        },
        {
          type: 'performer-reel-teaser',
          fieldName: 'teaser',
          options: {
            destination: getConfig('file').videoDir
          }
        },
        {
          type: 'performer-reel-thumbnail',
          fieldName: 'thumbnail',
          options: {
            destination: getConfig('file').imageDir,
            generateThumbnail: true,
            thumbnailSize: getConfig('image').videoThumbnail
          }
        }
      ],
      {}
    )
  )
  async update(
    @FilesUploaded() files: Record<string, any>,
    @Param('id') id: string,
    @Body() payload: VideoUpdatePayload,
    @CurrentUser() updater: PerformerDto
  ) {
    const details = await this.videoService.updateInfo(
      id,
      payload,
      files.video,
      files.teaser,
      files.thumbnail,
      updater);
    return DataResponse.ok(details);
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  async remove(
    @Param('id') id: string
  ) {
    const details = await this.videoService.delete(id);
    return DataResponse.ok(details);
  }
}
