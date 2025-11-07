import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  Get,
  UseGuards,
  Query
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, PageableData } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { StudioDto } from 'src/modules/studio/dtos';
import { EarningService } from '../services/earning.service';
import {
  EarningSearchRequestPayload
} from '../payloads';
import {
  IEarning,
  IEarningStatResponse
} from '../dtos/earning.dto';

@Injectable()
@Controller('earning')
export class StudioEarningController {
  constructor(private readonly earningService: EarningService) {}

  @Get('/studio/search')
  @Roles('studio')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async studioSearch(
    @Query() req: EarningSearchRequestPayload,
    @CurrentUser() studio: StudioDto
  ): Promise<DataResponse<PageableData<IEarning>>> {
    req.targetId = studio._id?.toString();
    const data = await this.earningService.search(req);
    return DataResponse.ok(data);
  }

  @Get('/studio/stats')
  @Roles('studio')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async studioStats(
    @Query() req: EarningSearchRequestPayload,
    @CurrentUser() studio: StudioDto
  ): Promise<DataResponse<IEarningStatResponse>> {
    req.targetId = studio._id?.toString();
    const data = await this.earningService.stats(req, {
      includingStudioEarning: true
    });
    return DataResponse.ok(data);
  }

  @Get('/studio/payout')
  @Roles('studio')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async studioPayout(
    @Query() req: EarningSearchRequestPayload,
    @CurrentUser() studio: StudioDto
  ): Promise<DataResponse<IEarningStatResponse>> {
    req.targetId = studio._id?.toString();
    const data = await this.earningService.calculatePayoutRequestStats(req);
    return DataResponse.ok(data);
  }
}
