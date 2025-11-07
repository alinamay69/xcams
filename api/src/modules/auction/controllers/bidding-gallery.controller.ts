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
import { GalleryService } from 'src/modules/performer-assets/services';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { UserDto } from '../../user/dtos';
import { BiddingGalleryDto } from '../dtos';
import { BiddingGalleryService } from '../services/bidding-gallery.service';
import { BiddingGalleryCreatePayload } from '../payloads/bidding-gallery.payload';
import { BiddingSearchRequest } from '../payloads';

@Injectable()
@Controller('bidding-gallery')
export class BiddingGalleryController {
  constructor(
    private readonly biddingGalleryService: BiddingGalleryService,
    @Inject(forwardRef(() => GalleryService))
    private readonly galleryService: GalleryService
  ) { }

  @Post()
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @CurrentUser() user: UserDto,
    @Body() payload: BiddingGalleryCreatePayload
  ): Promise<DataResponse<BiddingGalleryDto>> {
    const data = await this.biddingGalleryService.create(payload, user);
    return DataResponse.ok(data);
  }

  @Get('/:id/max')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getMaxPrice(
    @Param('id') id: string
  ): Promise<DataResponse<any>> {
    const gallery = await this.galleryService.findById(id);
    if (!gallery) throw new EntityNotFoundException();
    const data = await this.biddingGalleryService.getMaxPrice(id);
    return DataResponse.ok(data);
  }

  @Get('/:id/check-exist-bid')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getBid(
    @Param('id') targetId: string
  ): Promise<DataResponse<{status: boolean}>> {
    const haveBidding = await this.biddingGalleryService.checkExistBid(targetId);
    return DataResponse.ok({ status: haveBidding });
  }

  @Get('/search')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async searchBid(
    @Query() query: BiddingSearchRequest
  ): Promise<DataResponse<any>> {
    const data = await this.biddingGalleryService.searchBiddings(query);
    return DataResponse.ok(data);
  }
}
