import { GiftCreatePayload } from './../payloads/gift-create.payload';
import { DataResponse } from './../../../kernel/models/data-response.model';
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Request, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from '@nestjs/common';
import { GiftService } from '../services/gift.service';
import { GiftDto } from '../dtos';
import { CurrentUser, Roles } from 'src/modules/auth/decorators';
import { RoleGuard } from 'src/modules/auth/guards';
import { ObjectId } from 'mongoose';
import { PerformerDto } from 'src/modules/performer/dtos';
import { FileDto, FileUploadInterceptor, FileUploaded } from 'src/modules/file';
import { PageableData, getConfig } from 'src/kernel';
import { UserDto } from 'src/modules/user/dtos';
import { Request as Req } from 'express';

@Controller('gift')
export class GiftController {
  constructor(
      private readonly giftService: GiftService
  ){}

  @Get('')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getGifts(
    @CurrentUser() performer: PerformerDto
  ): Promise<DataResponse<PageableData<GiftDto>>> {
    const gifts = await this.giftService.getGifts(performer);
    return DataResponse.ok(gifts)
  }

  @Post('/')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async createGift(
    @Body() payload: GiftCreatePayload,
    @CurrentUser() performer: PerformerDto
  ): Promise<DataResponse<GiftDto>> {
    const gift = await this.giftService.createGift(payload, performer);

    return DataResponse.ok(gift)
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async deleteById(
    @Param('id') giftId: ObjectId,
    @CurrentUser() performer: PerformerDto
  ): Promise<any> {
    const resp = await this.giftService.deleteById(giftId, performer);

    return DataResponse.ok(resp)
  }

  @Delete('/archive/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async deleteByIdInArchive(
    @Param('id') giftId: ObjectId
  ): Promise<any> {
    const resp = await this.giftService.deleteByIdInArchive(giftId);

    return DataResponse.ok(resp)
  }

  @Post('')
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async sendGift(
    @Param('id') giftId: ObjectId,
    @CurrentUser() sender: UserDto
  ): Promise<DataResponse<GiftDto>> {
    const resp = await this.giftService.sendGift(giftId, sender);

    return DataResponse.ok(resp)
  }

  @Post('/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UseInterceptors(
    FileUploadInterceptor('performer-gift', 'gift', {
      destination: getConfig('file').giftDir
    })
  )
  async uploadPerformerDocument(
    @FileUploaded() file: FileDto,
    @Request() request: Req
  ): Promise<any> {
    return DataResponse.ok({
      ...file,
      url: `${file.getUrl()}?giftId=${file._id}&token=${
        request.headers.authorization
      }`
    });
  }

  // API for user
  @Get('/performer/:id')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async userGetGifts(
    @Param('id') performerId: ObjectId
  ): Promise<DataResponse<PageableData<GiftDto>>> {
    const gifts = await this.giftService.userGetGifts(performerId);
    return DataResponse.ok(gifts)
  }
}
