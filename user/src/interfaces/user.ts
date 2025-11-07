import { ISearch, IStats } from './utils';

export interface IUser {
  _id: string;
  avatar: string;
  username?: string;
  name: string;
  email: string;
  gender?: string;
  firstName?: string;
  lastName?: string;
  country?: string;
  roles?: Array<string>;
  role?: string;
  phone?: string;
  city?: string;
  state?: string;
  timezone?: string;
  dateOfBirth?: Date;
  balance: number;
  isPerformer?: boolean;
  stats?: IStats;
  twoFactorAuthenticationEnabled: boolean;
  enableGhostMode?: boolean;
  displayName?: string;
  memberRank?: any;
  deliveryAddress?: string;
  postalCode?: string;
}

export interface IUserSearch extends ISearch {
  role?: string;
}

export interface IRanking {
  points: number;
  badgingIcon: string;
  badgingColor: string;
  badgingName: string;
}
