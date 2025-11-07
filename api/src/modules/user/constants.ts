export const ROLE_ADMIN = 'admin';
export const ROLE_USER = 'user';
export const ROLE_SUB_ADMIN = 'sub_admin';

export const USER_ROLES = {
  ADMIN: ROLE_ADMIN,
  USER: ROLE_USER,
  SUB_ADMIN: ROLE_SUB_ADMIN
};

export const STATUS_PENDING = 'pending';
export const STATUS_ACTIVE = 'active';
export const STATUS_INACTIVE = 'inactive';

// eslint-disable-next-line no-shadow
export enum STATUS {
  PENDING = 'pending',
  ACTIVE = 'active',
  INACTIVE = 'inactive'
}

export const GENDER_MALE = 'male';
export const GENDER_FEMALE = 'female';
// export const GENDER_TRANSGENDER = 'transgender';

export const GENDERS = [GENDER_MALE, GENDER_FEMALE];

// eslint-disable-next-line no-shadow
export enum PRIVILEGES {
  MENU = 'menu',
  BANNERS = 'banners',
  EMAIL_TEMPLATES = 'email_templates',
  STUDIOS = 'studios',
  USERS = 'users',
  PERFORMERS = 'performers',
  CATEGORIES = 'categories',
  STREAM_CATEGORIES = 'stream_categories',
  REPORT_CONTENT = 'report_content',
  SUB_ADMINS = 'sub_admins',
  PHOTOS = 'photos',
  GALLERIES = 'galleries',
  PRODUCTS = 'products',
  VIDEOS = 'videos',
  POSTS = 'posts',
  TOKEN_PACKAGES = 'token_packages',
  I18N = 'i18n',
  PAYMENTS = 'payments',
  ORDER= 'order',
  PAYOUT_REQUESTS = 'payout_requests',
  REELS = 'reels',
  REFUND_REQUEST = 'refund_request',
  SNAPCHAT_SUBSCRIPTION = 'snapchat_subscription',
  SUBSCRIPTION = 'subscription',
  SETTINGS = 'settings'
}
