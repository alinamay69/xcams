/* eslint-disable camelcase */
import { ApiProperty } from '@nestjs/swagger';
import {
  IsString, IsNotEmpty,
  IsOptional
} from 'class-validator';

export class ChannelCreatePayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
  chatId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  channelName: string;

  @ApiProperty()
  @IsOptional()
  status: string;

  @ApiProperty()
  @IsOptional()
  botToken: string;
}
