import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  UseInterceptors,
  UsePipes,
  ValidationPipe
} from '@nestjs/common';
import { DataResponse, getConfig } from 'src/kernel';
import { CurrentUser, Roles } from '../auth/decorators';
import { AuthGuard, RoleGuard } from '../auth/guards';
import { FileDto, FileUploadInterceptor, FileUploaded } from '../file';
import { PerformerDto } from '../performer/dtos';
import {
  AdvancedStoriesSearchPayload,
  StoriesCreatePayload,
  StoriesSearchPayload,
  StoriesUpdatePayload
} from './stories.payload';
import { StoriesService } from './stories.service';

@Controller('stories')
export class StoriesController {
  constructor(private readonly storiesService: StoriesService) {}

  @Post()
  @UseGuards(RoleGuard)
  @Roles('performer')
  @UseInterceptors(
    FileUploadInterceptor('stories', 'file', {
      destination: getConfig('file').publicDir
    })
  )
  @UsePipes(new ValidationPipe({ transform: true }))
  public async create(
    @FileUploaded() file: FileDto,
    @CurrentUser() performer: PerformerDto,
    @Body() payload: StoriesCreatePayload
  ) {
    return DataResponse.ok(
      await this.storiesService.create(file, payload, performer._id)
    );
  }

  @Put('/:id')
  @UseGuards(RoleGuard)
  @Roles('performer')
  @UsePipes(new ValidationPipe({ transform: true }))
  public async update(
    @CurrentUser() performer: PerformerDto,
    @Param('id') id: string,
    @Body() payload: StoriesUpdatePayload
  ) {
    return DataResponse.ok(
      await this.storiesService.update(id, payload, performer._id)
    );
  }

  @Delete('/:id')
  @UseGuards(RoleGuard)
  @Roles('performer')
  public async delete(
    @CurrentUser() performer: PerformerDto,
    @Param('id') id: string
  ) {
    return DataResponse.ok(await this.storiesService.delete(id, performer._id));
  }

  @Get('/:id/view')
  @UseGuards(RoleGuard)
  @Roles('performer')
  @UsePipes(new ValidationPipe({ transform: true }))
  public async view(
    @CurrentUser() performer: PerformerDto,
    @Param('id') id: string
  ) {
    return DataResponse.ok(await this.storiesService.view(id, performer._id));
  }

  @Get('/listing')
  @UseGuards(RoleGuard)
  @Roles('performer')
  @UsePipes(new ValidationPipe({ transform: true, forbidNonWhitelisted: true }))
  public async myList(
    @CurrentUser() performer: PerformerDto,
    @Query() payload: StoriesSearchPayload
  ) {
    return DataResponse.ok(
      await this.storiesService.myList(payload, performer._id)
    );
  }

  @Get('/search')
  @UseGuards(AuthGuard)
  @UsePipes(new ValidationPipe({ transform: true, forbidNonWhitelisted: true }))
  public async search(
    @Query() payload: AdvancedStoriesSearchPayload
  ) {
    return DataResponse.ok(await this.storiesService.search(payload));
  }

  @Get('/get-performer-story')
  @UsePipes(new ValidationPipe({ transform: true, forbidNonWhitelisted: true }))
  public async getPerformerHasNewStory(
  ) {
    return DataResponse.ok(await this.storiesService.getPerformerHasNewStory());
  }

  @Post('/:id/inc-view')
  @HttpCode(HttpStatus.OK)
  async increaseView(
    @Param('id') storyId: string
  ): Promise<DataResponse<any>> {
    await this.storiesService.increaseView(storyId);
    // TODO - check roles or other to response info
    return DataResponse.ok({
      success: true
    });
  }
}
