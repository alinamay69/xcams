import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  Get,
  UseGuards,
  Query,
  Post,
  Body,
  Delete,
  Param,
  Put,
  UseInterceptors
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, PageableData, getConfig } from 'src/kernel';
import { CurrentUser, Privileges, Roles } from 'src/modules/auth/decorators';
import { FileService } from 'src/modules/file/services';
import { FileDto, FileUploadInterceptor, FileUploaded } from 'src/modules/file';
import { PRIVILEGES } from 'src/modules/user/constants';
import { ReportContentService } from '../services/report-content.service';
import { ReportContentCreatePayload, ReportContentSearchRequestPayload } from '../payloads';
import { ReportContentDto } from '../dtos';
import { UserDto } from '../../user/dtos';

@Injectable()
@Controller('report-content')
export class ReportContentController {
  constructor(
    private readonly reportService: ReportContentService,
    private readonly fileService: FileService
  ) { }

  @Post('')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('user')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @Body() payload: ReportContentCreatePayload
  ): Promise<DataResponse<ReportContentDto>> {
    const data = await this.reportService.create(payload);
    return DataResponse.ok(data);
  }

  @Get('')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('admin')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async adminList(
    @Query() query: ReportContentSearchRequestPayload
  ): Promise<DataResponse<PageableData<ReportContentDto>>> {
    const data = await this.reportService.adminSearch(query);
    return DataResponse.ok(data);
  }

  @Put('/:id/reject')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('admin')
  @Privileges(PRIVILEGES.REPORT_CONTENT)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async rejectReport(
    @Param('id') id: string
  ): Promise<DataResponse<any>> {
    const data = await this.reportService.rejectReport(id);
    return DataResponse.ok(data);
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('admin')
  @Privileges(PRIVILEGES.REPORT_CONTENT)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async removeVideo(
    @Param('id') id: string
  ): Promise<DataResponse<any>> {
    const data = await this.reportService.remove(id);
    return DataResponse.ok(data);
  }

  @Get('/performers')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async performerList(
    @Query() query: ReportContentSearchRequestPayload,
    @CurrentUser() user: UserDto
  ): Promise<DataResponse<PageableData<ReportContentDto>>> {
    const data = await this.reportService.performerSearch(query, user);
    return DataResponse.ok(data);
  }

  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('admin')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async adminFindById(
    @Param('id') id: string
  ): Promise<any> {
    const data = await this.reportService.findById(id);
    return DataResponse.ok(data);

  }

  @Post('/streaming')
  @Roles('user')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    FileUploadInterceptor('report', 'report', {
      destination: getConfig('file').reportDir,
      generateThumbnail: true,
      // replaceByThumbnail: true,
      thumbnailSize: {
      width: 350,
      height: 350
      }
      })
  )
  async uploadReportStreamToAdmin(
    @FileUploaded() file: FileDto
  ): Promise<any> {
    await this.fileService.addRef(file._id, {
      itemId: file._id,
      itemType: 'report-stream'
    });
    return DataResponse.ok({
      ...file,
      url: file.getUrl()
    });
  }
}
