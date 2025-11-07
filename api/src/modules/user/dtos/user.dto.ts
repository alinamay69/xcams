import { ObjectId } from 'mongodb';
import { pick } from 'lodash';
import { FileDto } from 'src/modules/file';

export interface IUserResponse {
  _id?: ObjectId;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  roles?: string[];
  timezone?: string;
  avatar?: string;
  status?: string;
  gender?: string;
  balance?: number;
  country?: string;
  city?: string;
  dateOfBirth?: Date;
  state?: string;
  emailVerified?: boolean;
  stats?: {
    totalViewTime?: number;
    totalTokenEarned?: number;
    totalTokenSpent?: number;
  };
  isOnline?: boolean;
  onlineAt?: Date;
  offlineAt?: Date;
  totalOnlineTime?: number;
  createdAt?: Date;
  twoFactorAuthenticationEnabled?: boolean;
  username?: string;
  enableGhostMode?: boolean;
  displayName?: string;
  badgingColor?: string;
  deliveryAddress?: string;
  postalCode?: string;
}

export class UserDto {
  _id: ObjectId;

  name?: string;

  firstName: string;

  lastName: string;

  email: string;

  phone?: string;

  timezone?: string;

  roles: string[] = ['user'];

  avatarId?: string | ObjectId;

  avatarPath?: string;

  status?: string;

  username: string;

  gender?: string;

  balance?: number;

  dateOfBirth: Date;

  city?: string;

  stats?: any;

  state?: string;

  country: string;

  emailVerified: boolean;

  isOnline?: boolean;

  onlineAt?: Date;

  offlineAt?: Date;

  totalOnlineTime?: number;

  createdAt?: Date;

  twoFactorAuthenticationEnabled?: boolean;
  
  enableGhostMode?: boolean;

  displayName?: string;
  
  memberRank?: any;

  bufferBalance:number;

  deliveryAddress?: string;

  postalCode?: string;

  constructor(data?: Partial<UserDto>) {
    data
      && Object.assign(
        this,
        pick(data, [
          '_id',
          'name',
          'firstName',
          'lastName',
          'email',
          'phone',
          'roles',
          'avatarId',
          'timezone',
          'avatarPath',
          'status',
          'username',
          'gender',
          'balance',
          'stats',
          'country',
          'city',
          'dateOfBirth',
          'state',
          'emailVerified',
          'isOnline',
          'onlineAt',
          'offlineAt',
          'totalOnlineTime',
          'createdAt',
          'twoFactorAuthenticationEnabled',
          'enableGhostMode',
          'displayName',
          'memberRank',
          'bufferBalance',
          'deliveryAddress',
          'postalCode'
        ])
      );
  }

  toResponse(includePrivateInfo = false): IUserResponse {
    const publicInfo = {
      _id: this._id,
      avatar: FileDto.getPublicUrl(this.avatarPath),
      roles: this.roles,
      enableGhostMode: this.enableGhostMode,
      displayName: this.enableGhostMode ? 'Anonymous' : this.username,
      username: this.username,
      isOnline: this.isOnline,
      memberRank: this.memberRank
    };

    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      name: this.name || `${this.firstName} ${this.lastName}`,
      email: this.email,
      phone: this.phone,
      status: this.status,
      gender: this.gender,
      firstName: this.firstName,
      lastName: this.lastName,
      balance: this.balance,
      country: this.country,
      city: this.city,
      stats: this.stats,
      dateOfBirth: this.dateOfBirth,
      state: this.state,
      timezone: this.timezone,
      emailVerified: this.emailVerified,
      onlineAt: this.onlineAt,
      offlineAt: this.offlineAt,
      totalOnlineTime: this.totalOnlineTime,
      createdAt: this.createdAt,
      twoFactorAuthenticationEnabled: this.twoFactorAuthenticationEnabled,
      username: this.username,
      deliveryAddress: this.deliveryAddress,
      postalCode: this.postalCode
    };
  }

  toEmailResponse(): IUserResponse {
    const publicInfo = {
      _id: this._id,
      avatar: FileDto.getPublicUrl(this.avatarPath),
      roles: this.roles,
      isOnline: this.isOnline,
      enableGhostMode: this.enableGhostMode
    };

    return {
      ...publicInfo,
      name: this.name || `${this.firstName} ${this.lastName}`,
      email: this.email,
      phone: this.phone,
      status: this.status,
      gender: this.gender,
      firstName: this.firstName,
      lastName: this.lastName,
      balance: this.balance,
      country: this.country,
      city: this.city,
      stats: this.stats,
      dateOfBirth: this.dateOfBirth,
      state: this.state,
      timezone: this.timezone,
      emailVerified: this.emailVerified,
      onlineAt: this.onlineAt,
      offlineAt: this.offlineAt,
      totalOnlineTime: this.totalOnlineTime,
      createdAt: this.createdAt,
      username: this.enableGhostMode ? 'Anonymous' : this.username
    };
  }

  toPrivateRequestResponse() {
    return {
      _id: this._id,
      avatar: FileDto.getPublicUrl(this.avatarPath),
      roles: this.roles,
      username: this.username,
      balance: this.balance,
      isOnline: this.isOnline,
      displayName: this.enableGhostMode ? 'Anonymous' : this.username
    }
  }
}
