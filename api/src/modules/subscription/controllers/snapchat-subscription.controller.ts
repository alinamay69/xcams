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
  Param,
  ForbiddenException
} from '@nestjs/common';
import { RoleGuard, AuthGuard } from 'src/modules/auth/guards';
import { DataResponse, EntityNotFoundException, PageableData } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { UserDto } from 'src/modules/user/dtos';
import {
  SubscriptionSearchRequestPayload
} from '../payloads';
import {
  SubscriptionDto,
  ISubscriptionResponse
} from '../dtos/subscription.dto';
import { SnapchatSubscriptionService } from '../services/snapchat-subscription.service';

@Injectable()
@Controller('snapchat-subscriptions')
export class SnapchatSubscriptionController {
  constructor(private readonly snapchatSubscriptionService: SnapchatSubscriptionService) { }

  @Get('/performer/search')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async performerSearch(
    @Query() req: SubscriptionSearchRequestPayload,
    @CurrentUser() user: UserDto
  ): Promise<DataResponse<PageableData<SubscriptionDto>>> {
    const data = await this.snapchatSubscriptionService.performerSearch(req, user);
    return DataResponse.ok(data);
  }

  @Get('/user/search')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async userSearch(
    @Query() req: SubscriptionSearchRequestPayload,
    @CurrentUser() user: UserDto
  ): Promise<DataResponse<PageableData<ISubscriptionResponse>>> {
    const data = await this.snapchatSubscriptionService.userSearch(req, user);
    return DataResponse.ok({
      total: data.total,
      data: data.data.map((s) => s.toResponse(false))
    });
  }

  @Post('/cancel/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async userCancel(
    @Param('id') id: string,
    @CurrentUser() user: UserDto
  ): Promise<DataResponse<any>> {
    const subscription = await this.snapchatSubscriptionService.findById(id);
    if (!subscription) throw new EntityNotFoundException();
    if (subscription.userId?.toString() !== user._id?.toString()) throw new ForbiddenException();

    const data = await this.snapchatSubscriptionService.cancelSubscription(id, subscription);
    return DataResponse.ok(data);
  }

  @Post('users/resend/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({
    transform: true,
    whitelist: true
  }))
  public async resendSnapchatID(
    @Param('id') id: string
  ): Promise<DataResponse<{ success: boolean }>> {
    await this.snapchatSubscriptionService.resendSnapchatID(id);

    return DataResponse.ok({
      success: true
    });
  }

  @Post('/check-subscribed/:performerId')
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({
    transform: true,
    whitelist: true
  }))
  public async checkSubscribed(
    @Param('performerId') id: string,
    @CurrentUser() user: any
  ) {
    const resp = await this.snapchatSubscriptionService.checkSubscribed(id, user._id);
    return DataResponse.ok(resp)
  }

}
