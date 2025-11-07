import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, UseGuards, UsePipes, ValidationPipe } from "@nestjs/common";
import { RoleGuard } from "src/modules/auth/guards";
import { DataResponse } from "src/kernel";
import { PerformerDto } from "src/modules/performer/dtos";
import { CurrentUser, Roles } from "src/modules/auth/decorators";
import { StreamGoalsServide } from "../services";
import { StreamGoalResponse } from "../interface";
import { StreamGoalPayload } from "../payloads";

@Controller('streaming/goals')
export class StreamGoalsController {
  constructor(private readonly streamGoalService: StreamGoalsServide) {}

  @Post('/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  @UsePipes(new ValidationPipe({ transform: true, forbidNonWhitelisted: true }))
  async create(
    @Body() payload: StreamGoalPayload,
    @Param('id') streamId: string,
    @CurrentUser() currentUser: PerformerDto
  ): Promise<DataResponse<StreamGoalResponse>> {
    const result = await this.streamGoalService.create(streamId , payload, currentUser);
    return DataResponse.ok(result);
  }

  @Get('/search')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, forbidNonWhitelisted: true }))
  async search(
    @Query('id') streamId: string
  ): Promise<DataResponse<StreamGoalResponse>> {
    const results = await this.streamGoalService.loadGoals(streamId);
    return DataResponse.ok(results);
  }
}