/* eslint-disable camelcase */
import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Post,
  Body,
  Query,
  Param
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { ObjectId } from 'mongodb';
import { PerformerDto } from 'src/modules/performer/dtos';
import { UserDto } from '../../user/dtos';
import { PaymentService } from '../services/payment.service';
import { OrderService } from '../services/order.service';
import { SubscribeSnapchatPayload } from '../payloads/subscribe-snapchat.payload';
import { SubscribePerformerPayload } from '../payloads';
import { SubscribeAdminPayload } from '../payloads/subscribe-admin.payload';

@Injectable()
@Controller('payment')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly orderService: OrderService
  ) {}

  @Post('/purchase-tokens/:tokenId')
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async purchaseProducts(
    @CurrentUser() user: UserDto,
    @Param('tokenId') tokenId: string | ObjectId,
    @Body() payload: any
  ): Promise<DataResponse<any>> {
    const order = await this.orderService.createTokenOrderFromPayload(tokenId, user);
    const info = await this.paymentService.processSinglePayment(order, payload.gateway || 'ccbill');
    return DataResponse.ok(info);
  }

  @Post('/ccbill/callhook')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async ccbillCallhook(
    @Body() payload: Record<string, string>,
    @Query() req: Record<string, string>
  ): Promise<DataResponse<any>> {
    if (!['NewSaleSuccess', 'RenewalSuccess'].includes(req.eventType)) {
      return DataResponse.ok(false);
    }    

    let info;
    const data = {
      ...payload,
      ...req
    };
    switch (req.eventType) {
      case 'RenewalSuccess':
        info = await this.paymentService.ccbillRenewalSuccessWebhook(data);
        break;
      default:
        info = await this.paymentService.ccbillSinglePaymentSuccessWebhook(
          data
        );
        break;
    }
    return DataResponse.ok(info);
  }

  @Post('/subscribe/snapchat')
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async subscribeSnapchat(
    @CurrentUser() user: UserDto,
    @Body() payload: SubscribeSnapchatPayload
  ): Promise<DataResponse<any>> {
    const order = await this.orderService.createForSnapchatSubscription(payload, user);
    let info;

    if (payload.gateway === 'paypal') {
      info = await this.paymentService.subscribeSnapchatByPaypal(order, 'paypal');
    } else {
    info = await this.paymentService.subscribeSnapchat(order, payload.gateway);    
    }
    
    return DataResponse.ok(info);
  }

  @Post('/subscribe/performers')
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async subscribePerformer(
    @CurrentUser() user: UserDto,
    @Body() payload: SubscribePerformerPayload
  ): Promise<DataResponse<any>> {
    const order = await this.orderService.createForPerformerSubscription(payload, user);
    const info = await this.paymentService.subscribePerformer(order, payload.gateway);    
    return DataResponse.ok(info);
  }

  @Post('/subscribe/admin')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async subscribeAdmin(
    @CurrentUser() performer: PerformerDto,
    @Body() payload: SubscribeAdminPayload
  ): Promise<DataResponse<any>> {
    const order = await this.orderService.createForAdminSubscription(payload, performer);
    const info = await this.paymentService.subscribeAdmin(order, payload.gateway);
    return DataResponse.ok(info);
  }
}
