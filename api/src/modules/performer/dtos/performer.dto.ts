import { ObjectId } from 'mongodb';
import { pick } from 'lodash';
import { FileDto } from 'src/modules/file';
import { ICommissionSetting } from './performer-commission.dto';

interface ValueSchedule {
  start: string;
  end: string;
  closed: boolean;
}

export interface ISchedule {
  mon: ValueSchedule;
  tue: ValueSchedule;
  wed: ValueSchedule;
  thu: ValueSchedule;
  fri: ValueSchedule;
  sat: ValueSchedule;
  sun: ValueSchedule;
}

export interface BankTransferInterface {
  type: string;
  withdrawCurrency: string;
  taxPayer: string;
  bankName: string;
  bankAddress: string;
  bankCity: string;
  bankState: string;
  bankZip: string;
  bankCountry: string;
  bankAcountNumber: string;
  bankSWIFTBICABA: string;
  holderOfBankAccount: string;
  additionalInformation: string;
  payPalAccount: string;
  checkPayable: string;
}

export interface DirectDepositInterface {
  depositFirstName: string;
  depositLastName: string;
  accountingEmail: string;
  directBankName: string;
  accountType: string;
  accountNumber: string;
  routingNumber: string;
}

export interface IPaxum {
  paxumName: string;
  paxumEmail: string;
  paxumAdditionalInformation: string;
}

export interface IBitpay {
  bitpayName: string;
  bitpayEmail: string;
  bitpayAdditionalInformation: string;
  enablePeekIn: boolean;
}

export interface IPerformerResponse {
  _id?: ObjectId;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  phoneCode?: string; // international code prefix
  status?: string;
  avatar?: string;
  idVerificationId?: ObjectId;
  streamingStatus?: string;
  streamingTitle?: string;
  documentVerificationId?: ObjectId;
  gender?: string;
  country?: string;
  city?: string;
  state?: string;
  zipcode?: string;
  address?: string;
  languages?: string[];
  tags?: string[];
  studioId?: ObjectId;
  categoryIds?: ObjectId[];
  categories?: string[];
  createdBy?: ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
  height?: string;
  weight?: string;
  bio?: string;
  eyes?: string;
  maxParticipantsAllowed?: number;
  sexualReference?: string;
  aboutMe?: string;
  bust?: string;
  hair?: string;
  ethnicity?: string;
  pubicHair?: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
  platinumMonthlyPrice?: number;
  platinumYearlyPrice?: number;
  diamondMonthlyPrice?: number;
  diamondYearlyPrice?: number;
  dateOfBirth?: Date;
  timezone?: string;
  bankTransferOption?: BankTransferInterface;
  directDeposit?: DirectDepositInterface;
  isSubscribed?: boolean;
  verified?: boolean;
  paxum?: IPaxum;
  bitpay?: IBitpay;
  stats?: {
    favorites?: number;
    totalVideos?: number;
    totalPhotos?: number;
    totalGalleries?: number;
    totalProducts?: number;
    totalStreamTime?: number;
    totalTokenEarned?: number;
    totalTokenSpent?: number;
  };
  isOnline?: boolean;
  watching?: number;
  isFavorite?: boolean;
  onlineAt?: Date;
  offlineAt?: Date;
  socials?: any;
  commissionSetting?: ICommissionSetting;
  privateCallPrice?: number;
  groupCallPrice?: number;
  lastStreamingTime?: Date;
  twoFactorAuthenticationEnabled?: boolean;
  metaTitle: string;
  metaDescription: string;
  metaKeyword: string;
  username: string;
  isBlocked: boolean;
  isStreaming: boolean;
  activateGiftGiving: boolean;
  badgingTierToken?: number;
  telegramUsername?: string;
  tokenPerMessage?: number;
  enablePeekIn?: boolean;
}

export class PerformerDto {
  _id: ObjectId;

  name?: string;

  firstName?: string;

  lastName?: string;

  username?: string;

  email?: string;

  phone?: string;

  streamingStatus?: string;

  streamingTitle?: string;

  phoneCode?: string; // international code prefix

  status?: string;

  avatarId?: ObjectId;

  avatarPath?: string;

  idVerificationId?: ObjectId;

  documentVerificationId?: ObjectId;

  isSubscribed?: boolean;

  idVerification?: any;

  documentVerification?: any;

  releaseFormId?: ObjectId;

  releaseForm?: any;

  avatar?: any;

  gender?: string;

  country?: string;

  city?: string;

  state?: string;

  zipcode?: string;

  address?: string;

  languages?: string[];

  tags?: string[];

  telegramUsername?: string;

  studioId?: ObjectId;

  categoryIds?: ObjectId[];

  categories?: string[];

  schedule?: ISchedule;

  timezone?: string;

  verified?: boolean;

  noteForUser?: string;

  createdBy?: ObjectId;

  createdAt?: Date;

  updatedAt?: Date;

  height?: string;

  weight?: string;

  bio?: string;

  eyes?: string;

  sexualReference?: string;

  pubicHair?: string;

  hair?: string;

  bust?: string;

  aboutMe?: string;

  ethnicity?: string;

  bankTransferOption?: BankTransferInterface;

  directDeposit?: DirectDepositInterface;

  paxum?: IPaxum;

  bitpay?: IBitpay;

  monthlyPrice?: number;

  yearlyPrice?: number;

  platinumMonthlyPrice?: number;

  platinumYearlyPrice?: number;

  diamondMonthlyPrice?: number;

  diamondYearlyPrice?: number;

  dateOfBirth?: Date;

  stats?: {
    favorites?: number;
    totalVideos?: number;
    totalPhotos?: number;
    totalGalleries?: number;
    totalProducts?: number;
    totalStreamTime?: number;
    totalTokenEarned?: number;
    totalTokenSpent?: number;
  };

  balance?: number;

  isPerformer = true;

  emailVerified?: boolean;

  isOnline?: boolean;

  watching?: number;

  onlineAt?: Date;

  offlineAt?: Date;

  isStreaming?: boolean;

  isFavorite: boolean;

  isBlocked?: boolean;

  socials?: any;

  commissionSetting?: ICommissionSetting;

  maxParticipantsAllowed?: number;

  privateCallPrice: number;

  groupCallPrice: number;

  lastStreamingTime: Date;

  studioInfo: any;

  twoFactorAuthenticationEnabled?: boolean;

  snapchatId: string;

  metaTitle: string;

  metaDescription: string;

  metaKeyword: string;

  activateGiftGiving: boolean;

  badgingTierToken?: number;

  monthlySnapchatSubscription?: number;

  snapchatSubscriptionStatus?: boolean;

  isSnapchatSubscribed?: boolean;

  tokenPerMessage: number;

  peekInTimeLimit: number;

  peekInPrice: number;

  enablePeekIn: boolean;

  constructor(data?: Partial<PerformerDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'name',
        'firstName',
        'lastName',
        'name',
        'username',
        'email',
        'phone',
        'phoneCode',
        'status',
        'avatarId',
        'avatarPath',
        'bankTransferOption',
        'directDeposit',
        'maxParticipantsAllowed',
        'paxum',
        'telegramUsername',
        'bitpay',
        'streamingStatus',
        'streamingTitle',
        'idVerificationId',
        'idVerification',
        'documentVerificationId',
        'documentVerification',
        'releaseFormId',
        'releaseForm',
        'gender',
        'country',
        'city',
        'state',
        'zipcode',
        'address',
        'languages',
        'tags',
        'studioId',
        'categoryIds',
        'categories',
        'schedule',
        'timezone',
        'noteForUser',
        'createdBy',
        'createdAt',
        'updatedAt',
        'eyes',
        'height',
        'weight',
        'bio',
        'sexualReference',
        'hair',
        'pubicHair',
        'ethnicity',
        'aboutMe',
        'bust',
        'dateOfBirth',
        'monthlyPrice',
        'yearlyPrice',
        'platinumMonthlyPrice',
        'platinumYearlyPrice',
        'diamondMonthlyPrice',
        'diamondYearlyPrice',
        'balance',
        'isPerformer',
        'isSubscribed',
        'emailVerified',
        'isOnline',
        'watching',
        'onlineAt',
        'offlineAt',
        'isStreaming',
        'isFavorite',
        'isBlocked',
        'socials',
        'verified',
        'stats',
        'commissionSetting',
        'privateCallPrice',
        'groupCallPrice',
        'lastStreamingTime',
        'studioInfo',
        'twoFactorAuthenticationEnabled',
        'metaTitle',
        'metaDescription',
        'metaKeyword',
        'activateGiftGiving',
        'badgingTierToken',
        'snapchatId',
        'monthlySnapchatSubscription',
        'snapchatSubscriptionStatus',
        'isSnapchatSubscribed',
        'tokenPerMessage',
        'peekInTimeLimit',
        'peekInPrice',
        'enablePeekIn'
      ])
    );
  }

  toResponse(includePrivateInfo = false): IPerformerResponse {
    const publicInfo = {
      _id: this._id,
      avatar: FileDto.getPublicUrl(this.avatarPath),
      username: this.username,
      dateOfBirth: this.dateOfBirth,
      phone: this.phone,
      isOnline: this.isOnline,
      watching: this.watching,
      gender: this.gender,
      isStreaming: this.isStreaming,
      isFavorite: this.isFavorite,
      socials: this.socials,
      stats: this.stats,
      lastStreamingTime: this.lastStreamingTime,
      streamingStatus: this.streamingStatus,
      streamingTitle: this.streamingTitle,
      country: this.country,
      city: this.city,
      state: this.state,
      zipcode: this.zipcode,
      address: this.address,
      languages: this.languages,
      categoryIds: this.categoryIds,
      categories: this.categories,
      telegramUsername: this.telegramUsername,
      tags: this.tags,
      aboutMe: this.aboutMe,
      isBlocked: this.isBlocked,
      privateCallPrice: this.privateCallPrice,
      groupCallPrice: this.groupCallPrice,
      offlineAt: this.offlineAt,
      metaTitle: this.metaTitle,
      metaDescription: this.metaDescription,
      metaKeyword: this.metaKeyword,
      activateGiftGiving: this.activateGiftGiving,
      badgingTierToken: this.badgingTierToken,
      snapchatId: this.snapchatId,
      monthlySnapchatSubscription: this.monthlySnapchatSubscription,
      snapchatSubscriptionStatus: this.snapchatSubscriptionStatus,
      isSnapchatSubscribed: this.isSnapchatSubscribed,
      isSubscribed: this.isSubscribed,
      tokenPerMessage: this.tokenPerMessage,
      peekInTimeLimit: this.peekInTimeLimit,
      peekInPrice: this.peekInPrice,
      enablePeekIn: this.enablePeekIn
    };

    const privateInfo = {
      email: this.email,
      phone: this.phone,
      phoneCode: this.phoneCode,
      status: this.status,
      name: this.getName(),
      firstName: this.firstName,
      lastName: this.lastName,
      city: this.city,
      state: this.state,
      zipcode: this.zipcode,
      address: this.address,
      languages: this.languages,
      idVerificationId: this.idVerificationId,
      documentVerificationId: this.documentVerificationId,
      documentVerification: this.documentVerification,
      releaseFormId: this.releaseFormId,
      releaseForm: this.releaseForm,
      idVerification: this.idVerification,
      schedule: this.schedule,
      timezone: this.timezone,
      noteForUser: this.noteForUser,
      bankTransferOption: this.bankTransferOption,
      directDeposit: this.directDeposit,
      paxum: this.paxum,
      bitpay: this.bitpay,
      height: this.height,
      weight: this.weight,
      bio: this.bio,
      eyes: this.eyes,
      sexualReference: this.sexualReference,
      telegramUsername: this.telegramUsername,
      hair: this.hair,
      aboutMe: this.aboutMe,
      pubicHair: this.pubicHair,
      bust: this.bust,
      ethnicity: this.ethnicity,
      tags: this.tags,
      monthlyPrice: this.monthlyPrice,
      yearlyPrice: this.yearlyPrice,
      platinumMonthlyPrice: this.platinumMonthlyPrice,
      platinumYearlyPrice: this.platinumYearlyPrice,
      diamondMonthlyPrice: this.diamondMonthlyPrice,
      diamondYearlyPrice: this.diamondYearlyPrice,
      stats: this.stats,
      balance: this.balance,
      isPerformer: this.isPerformer,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      emailVerified: this.emailVerified,
      verified: this.verified,
      onlineAt: this.onlineAt,
      offlineAt: this.offlineAt,
      privateCallPrice: this.privateCallPrice,
      groupCallPrice: this.groupCallPrice,
      maxParticipantsAllowed: this.maxParticipantsAllowed,
      commissionSetting: this.commissionSetting,
      studioId: this.studioId,
      studioInfo: this.studioInfo,
      twoFactorAuthenticationEnabled: this.twoFactorAuthenticationEnabled,
      activateGiftGiving: this.activateGiftGiving,
      badgingTierToken: this.badgingTierToken,
      tokenPerMessage: this.tokenPerMessage
    };
    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      ...privateInfo
    };
  }

  getName() {
    if (this.name) return this.name;
    return [this.firstName || '', this.lastName || ''].join(' ').trim();
  }

  toSearchResponse(): Partial<IPerformerResponse> {
    return {
      _id: this._id,
      avatar: FileDto.getPublicUrl(this.avatarPath),
      username: this.username,
      gender: this.gender,
      languages: this.languages,
      tags: this.tags,
      streamingStatus: this.streamingStatus,
      streamingTitle: this.streamingTitle,
      aboutMe: this.aboutMe,
      isFavorite: this.isFavorite,
      isBlocked: this.isBlocked,
      isStreaming: this.isStreaming,
      isOnline: this.isOnline,
      watching: this.watching,
      lastStreamingTime: this.lastStreamingTime,
      privateCallPrice: this.privateCallPrice,
      groupCallPrice: this.groupCallPrice,
      categoryIds: this.categoryIds,
      categories: this.categories,
      stats: this.stats,
      dateOfBirth: this.dateOfBirth,
      offlineAt: this.offlineAt,
      badgingTierToken: this.badgingTierToken,
      tokenPerMessage: this.tokenPerMessage,
      enablePeekIn: this.enablePeekIn
    };
  }

  toPublicDetailsResponse() {
    return {
      _id: this._id,
      avatar: FileDto.getPublicUrl(this.avatarPath),
      username: this.username,
      status: this.status,
      gender: this.gender,
      country: this.country,
      streamingStatus: this.streamingStatus,
      streamingTitle: this.streamingTitle,
      city: this.city,
      state: this.state,
      zipcode: this.zipcode,
      address: this.address,
      languages: this.languages,
      categoryIds: this.categoryIds,
      categories: this.categories,
      schedule: this.schedule,
      timezone: this.timezone,
      noteForUser: this.noteForUser,
      height: this.height,
      weight: this.weight,
      bio: this.bio,
      eyes: this.eyes,
      tags: this.tags,
      hair: this.hair,
      aboutMe: this.aboutMe,
      pubicHair: this.pubicHair,
      bust: this.bust,
      ethnicity: this.ethnicity,
      sexualReference: this.sexualReference,
      monthlyPrice: this.monthlyPrice,
      yearlyPrice: this.yearlyPrice,
      platinumMonthlyPrice: this.platinumMonthlyPrice,
      platinumYearlyPrice: this.platinumYearlyPrice,
      diamondMonthlyPrice: this.diamondMonthlyPrice,
      diamondYearlyPrice: this.diamondYearlyPrice,
      stats: this.stats,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      dateOfBirth: this.dateOfBirth,
      isOnline: this.isOnline,
      watching: this.watching,
      isStreaming: this.isStreaming,
      isFavorite: this.isFavorite,
      isBlocked: this.isBlocked,
      verified: this.verified,
      socials: this.socials,
      privateCallPrice: this.privateCallPrice,
      groupCallPrice: this.groupCallPrice,
      maxParticipantsAllowed: this.maxParticipantsAllowed,
      onlineAt: this.onlineAt,
      offlineAt: this.offlineAt,
      telegramUsername: this.telegramUsername,
      lastStreamingTime: this.lastStreamingTime,
      metaTitle: this.metaTitle,
      metaDescription: this.metaDescription,
      metaKeyword: this.metaKeyword,
      activateGiftGiving: this.activateGiftGiving,
      badgingTierToken: this.badgingTierToken,
      snapchatId: this.snapchatId,
      monthlySnapchatSubscription: this.monthlySnapchatSubscription,
      snapchatSubscriptionStatus: this.snapchatSubscriptionStatus,
      isSnapchatSubscribed: this.isSnapchatSubscribed,
      isSubscribed: this.isSubscribed,
      tokenPerMessage: this.tokenPerMessage,
      enablePeekIn: this.enablePeekIn
    };
  }

  toPrivateRequestResponse() {
    return {
      _id: this._id,
      avatar: FileDto.getPublicUrl(this.avatarPath),
      username: this.username,
      isOnline: this.isOnline,
      isPerformer: true
    }
  }
}

export class BlockSettingDto {
  _id: ObjectId;

  performerId: ObjectId;

  countries: string[];

  userIds: ObjectId[] | string[];

  usersInfo?: any[];

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<BlockSettingDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'performerId',
        'countries',
        'userIds',
        'usersInfo',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
