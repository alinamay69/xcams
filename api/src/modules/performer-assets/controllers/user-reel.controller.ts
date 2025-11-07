import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  Get,
  Param,
  Query,
  // UseGuards,
  ValidationPipe,
  UsePipes,
  Request,
  UseInterceptors
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { UserDto } from 'src/modules/user/dtos';
import { CurrentUser } from 'src/modules/auth/decorators';
import { UserInterceptor } from 'src/modules/auth/interceptors';
import { VideoService } from '../services/video.service';
import { VideoSearchRequest } from '../payloads';
import { VideoSearchService } from '../services/video-search.service';
import { AuthService } from '../../auth/services';

@Injectable()
@Controller('user/performer-assets/reels')
export class UserReelsController {
  constructor(
    private readonly videoService: VideoService,
    private readonly videoSearchService: VideoSearchService,
    private readonly authService: AuthService
  ) { }

  @Get('/search')
  // @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async search(
    @Query() req: VideoSearchRequest,
    @CurrentUser() user: UserDto,
    @Request() request: any
  ) {
    const query = req;
    query.type = 'reel';
    const auth = request.authUser && { _id: request.authUser.authId, source: request.authUser.source, sourceId: request.authUser.sourceId };
    const jwToken = request.authUser && this.authService.generateJWT(auth, { expiresIn: 2 * 60 * 60 });
    const resp = await this.videoSearchService.userSearch(query, user, jwToken);
    return DataResponse.ok(resp);
  }

  @Get('/auth/check')
  @HttpCode(HttpStatus.OK)
  async checkAuth() {
    return DataResponse.ok(true);
  }

  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  // @UseGuards(LoadUser)
  @UsePipes(new ValidationPipe({ transform: true }))
  async details(
    @Param('id') id: string,
    @CurrentUser() user: UserDto,
    @Request() req: any
  ) {
    const auth = req.authUser && { _id: req.authUser.authId, source: req.authUser.source, sourceId: req.authUser.sourceId };
    const jwToken = req.authUser && this.authService.generateJWT(auth, { expiresIn: 1 * 60 * 60 });
    const details = await this.videoService.userGetDetails(id, user, jwToken);
    return DataResponse.ok(details);
  }

  @Get('')
  @UseInterceptors(UserInterceptor)
  @HttpCode(HttpStatus.OK)
  async loadReelHome(
    @CurrentUser() user: UserDto
  ) {
    const resp = await this.videoSearchService.findReelsHome(user);
    return DataResponse.ok(resp);
  }
}
