import {
  Controller,
  Injectable,
  UseGuards,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  Put
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { Privileges, Roles } from 'src/modules/auth/decorators';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { PRIVILEGES } from 'src/modules/user/constants';
import { AdminPerformerCommissionPayload } from '../payloads';
import { PerformerCommissionDto } from '../dtos';
import { PerformerCommissionService } from '../services/performer-commission.service';

@Injectable()
@Controller('admin/performer-commission')
export class AdminPerformerCommissionController {
  constructor(
    private readonly performerCommissionService: PerformerCommissionService
  ) {}

  @Put('/update')
  @Roles('admin')
  @Privileges(PRIVILEGES.PERFORMERS)
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async update(
    @Body() payload: AdminPerformerCommissionPayload
  ): Promise<DataResponse<PerformerCommissionDto>> {
    const data = await this.performerCommissionService.update(
      payload,
      toObjectId(payload.performerId)
    );
    return DataResponse.ok(new PerformerCommissionDto(data));
  }
}
