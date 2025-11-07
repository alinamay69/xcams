import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UseGuards,
  Post,
  Body,
  Get,
  Param
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { Roles } from 'src/modules/auth/decorators';
import { PaymentService, PaypalService } from '../services';

@Injectable()
@Controller('paypal')
export class PaypalController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly paypalService: PaypalService
  ) {}

  @Post('orders/capture')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('user')
  async captureOrder(
    @Body()payload: any
  ): Promise<DataResponse<any>> {
    const info = await this.paymentService.paypalCaptureOrder(payload.orderID);
    return DataResponse.ok(info);
  }

  @Get('orders/detail/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  // @Roles('admin')
  async getOrder(
    @Param('id')id: any
  ): Promise<DataResponse<any>> {
    const info = await this.paypalService.getOrderDetails(id);
    return DataResponse.ok(info);
  }

  @Post('subscriptions/capture')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('user','performer')
  async captureSubscription(
    @Body()payload: any
  ): Promise<DataResponse<any>> {
    const info = await this.paymentService.paypalCaptureSubscription(payload);
    return DataResponse.ok(info);
  }
}
