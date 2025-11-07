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
  Get,
  Param,
  Query,
  forwardRef,
  Inject
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, EntityNotFoundException } from 'src/kernel';
import { VideoService } from 'src/modules/performer-assets/services';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { UserDto } from '../../user/dtos';
import { BiddingSearchRequest, BiddingVideoCreatePayload } from '../payloads';
import { BiddingVideoService } from '../services';
import { BiddingVideoDto } from '../dtos/bidding-video.dto';

@Injectable()
@Controller('bidding-video')
export class BiddingVideoController {
  constructor(
    private readonly biddingVideoService: BiddingVideoService,
    @Inject(forwardRef(() => VideoService))
    private readonly videoService: VideoService
  ) { }

  @Post()
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @CurrentUser() user: UserDto,
    @Body() payload: BiddingVideoCreatePayload
  ): Promise<DataResponse<BiddingVideoDto>> {
    const data = await this.biddingVideoService.create(payload, user);
    return DataResponse.ok(data);
  }

  @Get('/:id/max')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getMaxPrice(
    @Param('id') id: string
  ): Promise<DataResponse<any>> {
    const video = await this.videoService.findById(id);
    if (!video) throw new EntityNotFoundException();
    const data = await this.biddingVideoService.getMaxPrice(id);
    return DataResponse.ok(data);
  }

  @Get('/:id/check-exist-bid')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getBid(
    @Param('id') targetId: string
  ): Promise<DataResponse<{status: boolean}>> {
    const haveBidding = await this.biddingVideoService.checkExistBid(targetId);
    return DataResponse.ok({ status: haveBidding });
  }

  @Get('/search')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async searchBid(
    @Query() query: BiddingSearchRequest
  ): Promise<DataResponse<any>> {
    const data = await this.biddingVideoService.searchBiddings(query);
    return DataResponse.ok(data);
  }
}
