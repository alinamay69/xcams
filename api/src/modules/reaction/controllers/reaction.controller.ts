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
  Delete,
  Request
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { AuthService } from 'src/modules/auth/services';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { ReactionService } from '../services/reaction.service';
import { ReactionCreatePayload } from '../payloads';
import { ReactionDto } from '../dtos/reaction.dto';
import { UserDto } from '../../user/dtos';

@Injectable()
@Controller('reactions')
export class ReactionController {
  constructor(
    private readonly authService: AuthService,
    private readonly reactionService: ReactionService
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true }))
  async create(
    @Body() payload: ReactionCreatePayload,
    @Request() req: any
  ): Promise<DataResponse<ReactionDto>> {
    const data = await this.reactionService.create(payload, req);
    return DataResponse.ok(data);
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true }))
  async remove(
    @CurrentUser() user: UserDto,
    @Body() payload: ReactionCreatePayload
  ): Promise<DataResponse<boolean>> {
    const data = await this.reactionService.remove(payload, user);
    return DataResponse.ok(data);
  }
}
