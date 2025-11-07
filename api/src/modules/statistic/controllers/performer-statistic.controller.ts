import {
  HttpCode,
  HttpStatus,
  Controller,
  Get,
  Injectable,
  UseGuards,
  UsePipes,
  ValidationPipe
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { RoleGuard } from 'src/modules/auth/guards';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { UserDto } from 'src/modules/user/dtos';
import { PerformerStatisticService } from '../services';

@Injectable()
@Controller('statistics')
export class PerformerStatisticController {
  constructor(private readonly performerStatisticService: PerformerStatisticService) { }

  @Get('/performers')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true }))
  async getPerformerStats(
    @CurrentUser() user: UserDto
  ): Promise<any> {
    const data = await this.performerStatisticService.stats(user._id);
    return DataResponse.ok(data);
  }

  @Get('/performers/last-12months')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true }))
  async getStatsForLast12Months(
    @CurrentUser() user: UserDto
  ): Promise<any> {
    const data = await this.performerStatisticService.getStatsForLast12Months(user._id);
    return DataResponse.ok(data);
  }
}
