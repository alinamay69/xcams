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
import { ProductService } from 'src/modules/performer-assets/services';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { UserDto } from '../../user/dtos';
import { BiddingProductCreatePayload, BiddingSearchRequest } from '../payloads';
import { BiddingProductService } from '../services';
import { BiddingProductDto } from '../dtos';

@Injectable()
@Controller('bidding-product')
export class BiddingProductController {
  constructor(
    private readonly bidingProductService: BiddingProductService,
    @Inject(forwardRef(() => ProductService))
    private readonly productService: ProductService
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create( 
    @CurrentUser() user: UserDto,
    @Body() payload: BiddingProductCreatePayload
  ): Promise<DataResponse<BiddingProductDto>> {
    const data = await this.bidingProductService.create(payload, user);

    return DataResponse.ok(data);
  }

  @Get('/:id/max')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getMaxPrice(
    @Param('id') id: string
  ): Promise<DataResponse<any>> {
    const product = await this.productService.findById(id);
    if (!product) throw new EntityNotFoundException();
    const data = await this.bidingProductService.getMaxPrice(id);
    return DataResponse.ok(data);
  }

  @Get('/search')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async searchBid(
    @Query() query: BiddingSearchRequest
  ): Promise<DataResponse<any>> {
    const data = await this.bidingProductService.searchBiddings(query);

    return DataResponse.ok(data);
  }
}
