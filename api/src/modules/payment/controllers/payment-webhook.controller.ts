/* eslint-disable camelcase */
import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  Post,
  Body,
  Query,
  UseGuards
} from '@nestjs/common';
import { Roles } from 'src/modules/auth/decorators';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { PaymentService } from '../services/payment.service';

@Injectable()
@Controller('payment')
export class PaymentWebhookController {
  constructor(
    private readonly paymentService: PaymentService
  ) { }

  @Post('/paypal/callhook')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async paypalPaymentCallHook(
    @Body() payload: Record<string, string>
  ): Promise<DataResponse<any>> {
    // eslint-disable-next-line camelcase
    const { resource_type } = payload;
    if (!['checkout-order', 'sale', 'subscription'].includes(resource_type)) {
      return DataResponse.ok(false);
    }
    let info;
    if (['checkout-order'].includes(resource_type)) {
      info = await this.paymentService.paypalPaymentWebhook(payload);
    }
    // eslint-disable-next-line camelcase
    // if (resource_type.includes('sale')) {
    //   info = await this.paymentService.paypalSaleWebhook(payload);
    // }

    // eslint-disable-next-line camelcase
    if (resource_type.includes('subscription')) {
      info = await this.paymentService.paypalSubscriptionWebhook(payload);
    }
    return DataResponse.ok(info);
  }

  // redirect on user end and post here to recheck order
  @Post('/paypal/return')
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true }))
  async paypalRetun(
    @Body() payload: Record<string, string>,
    @Query() query: Record<string, string>
  ): Promise<DataResponse<any>> {
    if (!query.token && !payload.token) {
      return DataResponse.ok(false);
    }
    

    const resp = await this.paymentService.updatePaypalTransaction(query.token || payload.token);
    return DataResponse.ok(resp);
  }
}
