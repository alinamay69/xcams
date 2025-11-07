import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { SearchRequest } from "src/kernel";

export class GrantPrivilegePayload {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    privilege: string;
}

export class SearchPrivilegePayload extends SearchRequest {
    @ApiProperty()
    @IsString()
    @IsOptional()
    userId: string;
}