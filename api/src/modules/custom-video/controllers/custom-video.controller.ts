import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import { CurrentUser, Roles } from "src/modules/auth/decorators";
import { AuthGuard, RoleGuard } from "src/modules/auth/guards";
import { PerformerDto } from "src/modules/performer/dtos";
import { DataResponse, getConfig } from "src/kernel";
import { FilesUploaded, MultiFileUploadInterceptor } from "src/modules/file";
import { VideoCreatePayload } from "src/modules/performer-assets/payloads";
import { CustomVideoPayload, CustomVideoPaySearchload } from "../payloads/custom-video.payload";
import { CustomVideoService } from "../services/custom-video.service";


@Controller('custom-video')
export class CustomVideoController {
  constructor(
    private readonly customVideoService: CustomVideoService
  ) { }

  @Get('/search')
  @Roles('performer')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async search(
    @Query() req: CustomVideoPaySearchload,
    @CurrentUser() performer: PerformerDto
  ) {
    req.performerId = performer._id;
    const data = await this.customVideoService.search(req);
    return DataResponse.ok(data);
  }

  @Post()
  @Roles('performer')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @Body() payload: CustomVideoPayload,
    @CurrentUser() performer: PerformerDto
  ) {
    // eslint-disable-next-line no-param-reassign
    payload.performerId = performer._id;
    const data = await this.customVideoService.create(payload);
    return DataResponse.ok(data);
  }

  @Put('/:id')
  @Roles('performer')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async update(
    @Param('id') id: string,
    @Body() payload: CustomVideoPayload,
    @CurrentUser() performer: PerformerDto
  ) {
    const data = await this.customVideoService.update(payload, id, performer);
    return DataResponse.ok(data);
  }

  @Delete('/:id')
  @Roles('performer')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async delete(@Param('id') id: string) {
    const data = await this.customVideoService.delete(id);
    return DataResponse.ok(data);
  }

  @Get('/:id/view')
  @HttpCode(HttpStatus.OK)
  @Roles('performer', 'user')
  @UseGuards(RoleGuard)
  async details(@Param('id') id: string) {
    const details = await this.customVideoService.details(id);
    return DataResponse.ok(details);
  }

  @Post('/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UseInterceptors(
    // TODO - check and support multiple files!!!
    MultiFileUploadInterceptor(
      [
        {
          type: 'performer-custom-video',
          fieldName: 'video',
          options: {
            destination: getConfig('file').videoProtectedDir
          }
        }
      ],
      {}
    )
  )
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async uploadVideo(
    @FilesUploaded() files: Record<string, any>,
    @Body() payload: VideoCreatePayload,
    @CurrentUser() uploader: PerformerDto
  ): Promise<any> {
    const resp = await this.customVideoService.uploadVideo(
      files.video,
      payload,
      uploader
    );
    return DataResponse.ok(resp);
  }
}