import { Injectable, CanActivate, ExecutionContext, Inject } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { intersection } from 'lodash';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { Connection } from 'mongoose';
import { AuthService } from '../services';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
    @Inject(MONGO_DB_PROVIDER)
    private readonly connection: Connection
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const roles = this.reflector.get<string[]>('roles', context.getHandler());
    const privileges = this.reflector.get<string[]>('privileges', context.getHandler());
    if (!roles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    if (!request.headers.authorization) return false;
    const decodded = this.authService.verifyJWT(request.headers.authorization);
    if (!decodded) {
      return false;
    }
    const user =
      request.user ||
      (await this.authService.getSourceFromJWT(request.headers.authorization));
    if (!user || user.status !== 'active') {
      return false;
    }
    request.user = request.user || user;
    request.authUser = request.authUser || decodded;
    request.jwToken = request.jwToken || request.headers.authorization;
    if (user.isPerformer && roles.includes('performer')) {
      return true;
    }
    if (roles.includes('admin') && user.roles.includes('sub_admin')) {
      const myprivileges = await this.connection.model('SubAdminPrivilege').find({ userId: user._id });
      if (request.method !== 'GET') {
        const diff = intersection(myprivileges.map((a: any) => a.privilege), privileges);
        if (diff.length > 0) roles.push('sub_admin');
      } else {
        roles.push('sub_admin');
      }
    }
    const diff = intersection(user.roles, roles);
    return diff.length > 0;
  }
}
