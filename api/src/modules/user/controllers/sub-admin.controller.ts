import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Injectable,
    Param,
    Post,
    Put,
    Query,
    UseGuards,
    UsePipes,
    ValidationPipe
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { AuthGuard, RoleGuard } from 'src/modules/auth/guards';
import { CurrentUser, Privileges, Roles } from 'src/modules/auth/decorators';
import { AuthService } from 'src/modules/auth/services';
import { UserDto } from '../dtos';
import { PRIVILEGES } from '../constants';
import { SubAdminAuthCreatePayload, SubAdminAuthUpdatePayload, GrantPrivilegePayload, SearchPrivilegePayload } from '../payloads';
import { SubAdminService } from '../services';

@Injectable()
@Controller('sub-admin')
export class SubAdminController {
    constructor(
        private readonly subAdminService: SubAdminService,
        private readonly authService: AuthService
    ) { }

    @Post('/')
    @Roles('admin')
    @UseGuards(RoleGuard)
    @Privileges(PRIVILEGES.SUB_ADMINS)
    @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
    async createSubAdmin(
        @Body() payload: SubAdminAuthCreatePayload
    ): Promise<DataResponse<any>> {
        const subAdmin = await this.subAdminService.create(payload);
        if (payload.password) {
            // generate auth if have pw, otherwise will create random and send to user email?
            await this.authService.createAuthPassword({
                type: 'password',
                value: payload.password,
                source: 'user',
                key: payload.email,
                sourceId: subAdmin._id
            });
        }
        return DataResponse.ok(subAdmin);
    }

    @Put('/:userId')
    @Roles('admin')
    @UseGuards(RoleGuard)
    @Privileges(PRIVILEGES.SUB_ADMINS)
    @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
    async updateUser(
        @Body() payload: SubAdminAuthUpdatePayload,
        @Param('userId') userId: string
    ): Promise<DataResponse<any>> {
        await this.subAdminService.updateProfle(userId, payload);
        const subAdmin = await this.subAdminService.findById(userId);
        return DataResponse.ok(subAdmin);
    }

    @Post('/privilege/:userId')
    @Roles('admin')
    @UseGuards(RoleGuard)
    @Privileges(PRIVILEGES.SUB_ADMINS)
    @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
    async grantPrivilege(
        @Body() payload: GrantPrivilegePayload,
        @Param('userId') userId: string
    ): Promise<DataResponse<any>> {
        const privilege = await this.subAdminService.grant(userId, payload);
        return DataResponse.ok(privilege);
    }

    @Delete('/privilege/:id')
    @Roles('admin')
    @Privileges(PRIVILEGES.SUB_ADMINS)
    @UseGuards(RoleGuard)
    async removelPrivilege(
        @Param('id') id: string
    ) {
        const resp = await this.subAdminService.remove(id);
        return DataResponse.ok(resp);
    }

    @Get('/:userId/view')
    @HttpCode(HttpStatus.OK)
    @Roles('admin')
    @UseGuards(RoleGuard)
    async getDetails(
        @Param('userId') userId: string
    ): Promise<DataResponse<any>> {
        const subAdmin = await this.subAdminService.findById(userId);
        // TODO - check roles or other to response info
        return DataResponse.ok(subAdmin);
    }

    @Get('/privilege/search')
    @HttpCode(HttpStatus.OK)
    @Roles('admin')
    @UseGuards(RoleGuard)
    @UsePipes(new ValidationPipe({
        transform: true,
        whitelist: true
    }))
    async searchPrivilege(
        @Query() payload: SearchPrivilegePayload
    ): Promise<any> {
        const resp = await this.subAdminService.search(payload);
        return DataResponse.ok(resp);
    }

    @Get('/privilege/my-list')
    @HttpCode(HttpStatus.OK)
    @UseGuards(AuthGuard)
    @UsePipes(new ValidationPipe({ transform: true, forbidNonWhitelisted: true }))
    async myPrivilege(
        @CurrentUser() user: UserDto,
        @Query() payload: SearchPrivilegePayload
    ): Promise<any> {
        const resp = await this.subAdminService.myList(user._id, payload);
        return DataResponse.ok(resp);
    }
}