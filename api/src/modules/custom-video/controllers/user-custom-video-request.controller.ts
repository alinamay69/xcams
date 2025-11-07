import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query, UseGuards, UsePipes, ValidationPipe } from "@nestjs/common";
import { CurrentUser, Roles } from "src/modules/auth/decorators";
import { AuthGuard } from "src/modules/auth/guards";
import { UserDto } from "src/modules/user/dtos";
import { DataResponse } from "src/kernel";
import { PerformerDto } from "src/modules/performer/dtos";
import { CustomVideoPaySearchload, UserCustomVideoRequestPayload, UserCustomVideoRequestSearchPayload } from "../payloads/custom-video.payload";
import { UserCustomVideoRequestService } from "../services/user-custom-video-request.service";
import { CustomVideoService } from "../services/custom-video.service";

@Controller('user-custom-video')
export class UserCustomVideoRequestController {
  constructor(
    private readonly userCustomVideoService: UserCustomVideoRequestService,
    private readonly customVideoService: CustomVideoService
  ) {}

  @Post()
  @Roles('user')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @Body() payload: UserCustomVideoRequestPayload,
    @CurrentUser() user: UserDto
  ) {
    // eslint-disable-next-line no-param-reassign
    payload.userId = user._id;
    const data = await this.userCustomVideoService.create(payload);
    return DataResponse.ok(data);
  }

  @Get('/search')
  @Roles('user')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async userGetList(
    @Query() req: CustomVideoPaySearchload
  ) {
    const data = await this.customVideoService.search(req);
    return DataResponse.ok(data);
  }

  @Get('/get-list')
  @Roles('performer')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getListFormUser(
    @Query() req: UserCustomVideoRequestSearchPayload,
    @CurrentUser() performer: PerformerDto
  ) {
    req.performerId = performer._id;
    const data = await this.userCustomVideoService.getList(req);
    return DataResponse.ok(data);
  }

  @Get('/user/get-list')
  @Roles('performer')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getListRequesting(
    @Query() req: UserCustomVideoRequestSearchPayload,
    @CurrentUser() user: UserDto
  ) {
    req.userId = user._id;
    const data = await this.userCustomVideoService.userGetList(req);
    return DataResponse.ok(data);
  }

  @Put('/:id/reject')
  @Roles('performer')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async rejectRequest(
    @Param('id') id: string,
    @Body() payload: UserCustomVideoRequestPayload,
    @CurrentUser() performer: PerformerDto
  ) {
    const data = await this.userCustomVideoService.rejectRequest(payload, id, performer);
    return DataResponse.ok(data);
  }

  @Put('/:id/approve')
  @Roles('performer')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async approveRequest(
    @Param('id') id: string,
    @Body() payload: UserCustomVideoRequestPayload,
    @CurrentUser() performer: PerformerDto
  ) {
    const data = await this.userCustomVideoService.approveRequest(payload, id, performer);
    return DataResponse.ok(data);
  }
}