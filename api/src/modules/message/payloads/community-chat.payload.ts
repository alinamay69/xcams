import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CommunityChatPayload {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;
}