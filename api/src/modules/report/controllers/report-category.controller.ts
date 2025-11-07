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
  Put
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, PageableData } from 'src/kernel';
import { Privileges, Roles } from 'src/modules/auth/decorators';
import { PRIVILEGES } from 'src/modules/user/constants';
import { ReportCategoryService } from '../services/report-category.service';
import { ReportCategoryCreatePayload, ReportCategorySearchRequestPayload } from '../payloads/report-category.payload';
import { ReportCategoryDto } from '../dtos/report-category.dto';

@Injectable()
@Controller('report-category')
export class ReportCategoryController {
  constructor(
    private readonly reportCategoryService: ReportCategoryService
  ) { }

  @Post()
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('admin')
  @Privileges(PRIVILEGES.REPORT_CONTENT)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @Body() payload: ReportCategoryCreatePayload
  ): Promise<DataResponse<ReportCategoryDto>> {
    const data = await this.reportCategoryService.create(payload);
    return DataResponse.ok(data);
  }

  @Get('')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async search(
    @Query() query: ReportCategorySearchRequestPayload
  ): Promise<DataResponse<PageableData<ReportCategoryDto>>> {
    const data = await this.reportCategoryService.search(query);
    return DataResponse.ok(data);
  }

  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('admin')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async searchById(
    @Param('id') id: string
  ): Promise<DataResponse<ReportCategoryDto>> {
    const data = await this.reportCategoryService.searchById(id);
    return DataResponse.ok(data);
  }

  @Put('/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('admin')
  @Privileges(PRIVILEGES.REPORT_CONTENT)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async update(
    @Param('id') id: string,
    @Body() payload: ReportCategoryCreatePayload
  ): Promise<DataResponse<any>> {
    const data = await this.reportCategoryService.update(id, payload);
    return DataResponse.ok(data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('admin')
  @Privileges(PRIVILEGES.REPORT_CONTENT)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async delete(
    @Param('id') id: string
  ): Promise<DataResponse<any>> {
    const data = await this.reportCategoryService.delete(id);
    return DataResponse.ok(data);
  }
}
