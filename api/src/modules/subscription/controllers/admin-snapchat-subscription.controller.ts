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
import { Roles } from 'src/modules/auth/decorators';
import {
  SubscriptionSearchRequestPayload
} from '../payloads';
import {
  SubscriptionDto
} from '../dtos/subscription.dto';
import { SnapchatSubscriptionService } from '../services/snapchat-subscription.service';

@Injectable()
@Controller('admin/snapchat-subscriptions')
export class AdminSnapchatSubscriptionController {
  constructor(
    private readonly snapchatSubscriptionService: SnapchatSubscriptionService
  ) { }

  @Get('/search')
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async adminSearch(
    @Query() req: SubscriptionSearchRequestPayload
  ): Promise<DataResponse<PageableData<SubscriptionDto>>> {
    const data = await this.snapchatSubscriptionService.adminSearch(req);
    return DataResponse.ok(data);
  }
}
