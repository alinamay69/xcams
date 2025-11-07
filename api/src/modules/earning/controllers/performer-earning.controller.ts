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
import { PerformerDto } from 'src/modules/performer/dtos';
import { EarningService } from '../services/earning.service';
import {
  EarningSearchRequestPayload
} from '../payloads';
import {
  IEarning,
  IEarningStatResponse
} from '../dtos/earning.dto';
import { UserDto } from '../../user/dtos';

@Injectable()
@Controller('earning')
export class PerformerEarningController {
  constructor(private readonly earningService: EarningService) {}

  @Get('/performer/search')
  @Roles('performer')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async search(
    @Query() req: EarningSearchRequestPayload,
    @CurrentUser() performer: UserDto
  ): Promise<DataResponse<PageableData<IEarning>>> {
    req.targetId = performer._id?.toString();
    const data = await this.earningService.search(req);
    return DataResponse.ok(data);
  }

  @Get('/performer/stats')
  @Roles('performer')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async performerStats(
    @Query() req: EarningSearchRequestPayload,
    @CurrentUser() user: PerformerDto
  ): Promise<DataResponse<IEarningStatResponse>> {
    req.targetId = user._id?.toString();
    const options = user.studioId ? {
      includingStudioEarning: true
    } : null;
    const data = await this.earningService.stats(req, options);
    return DataResponse.ok(data);
  }

  @Get('/performer/payout')
  @Roles('performer')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async performerPayout(
    @Query() req: EarningSearchRequestPayload,
    @CurrentUser() user: UserDto
  ): Promise<DataResponse<IEarningStatResponse>> {
    req.targetId = user._id?.toString();
    const data = await this.earningService.calculatePayoutRequestStats(req);
    return DataResponse.ok(data);
  }

  @Get('/performer/pending')
  @Roles('performer')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getTotalPendingToken(
    @CurrentUser() currentUser: PerformerDto
  ): Promise<DataResponse<any>> {
    const data = await this.earningService.getTotalPendingToken(
      currentUser._id
    );
    return DataResponse.ok(data);
  }
}
