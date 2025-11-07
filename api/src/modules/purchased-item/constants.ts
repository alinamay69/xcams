/* eslint-disable no-shadow */
export const PURCHASE_ITEM_TYPE = {
  SALE_VIDEO: 'sale_video',
  PRODUCT: 'sale_product',
  PHOTO: 'sale_photo',
  TIP: 'tip',
  PRIVATE: 'stream_private',
  GROUP: 'stream_group',
  GIFT: 'gift',
  CONTRIBUTE: 'contribute',
  EVENT_PASS: 'event_pass',
  SNAPCHAT: 'monthly_snapchat_subscription',
  YEARLY_SUBSCRIPTION: 'yearly_subscription',
  MONTHLY_SUBSCRIPTION: 'monthly_subscription',
  PLATINUM_MONTHLY_SUBSCRIPTION: 'platinum_monthly_subscription',
  PLATINUM_YEARLY_SUBSCRIPTION: 'platinum_yearly_subscription',
  DIAMOND_MONTHLY_SUBSCRIPTION: 'diamond_monthly_subscription',
  DIAMOND_YEARLY_SUBSCRIPTION: 'diamond_yearly_subscription',
  CUSTOM_VIDEO: 'sale_custom_video',
  AUCTION_PRODUCT: 'auction_product',
  AUCTION_VIDEO: 'auction_video',
  AUCTION_GALLERY: 'auction_gallery',
  MESSAGE: 'message',
  PRIVATE_MESSAGE: 'private',
  PEEK_IN: 'peek_in'
};

export enum PurchaseItemType {
  SALE_VIDEO = 'sale_video',
  PRODUCT = 'sale_product',
  PHOTO = 'sale_photo',
  TIP = 'tip',
  PRIVATE = 'stream_private',
  GROUP = 'stream_group',
  SNAPCHAT = 'snapchat',
  PEEK_IN = 'peek_in'
}

export const PURCHASE_ITEM_STATUS = {
  PENDING: 'pending',
  SUCCESS: 'success',
  CANCELLED: 'cancelled'
};

export const PURCHASE_ITEM_TARGET_TYPE = {
  PRODUCT: 'product',
  VIDEO: 'video',
  PHOTO: 'photo',
  TIP: 'tip',
  PRIVATE: 'stream_private',
  GROUP: 'stream_group',
  GIFT: 'gift',
  CONTRIBUTE: 'contribute',
  EVENT_PASS: 'event_pass',
  CUSTOM_VIDEO: 'custom_video'
};

export const ORDER_TOKEN_STATUS = {
  PROCESSING: 'processing',
  SHIPPING: 'shipping',
  DELIVERED: 'delivered',
  REFUNDED: 'refunded'
};

export enum PURCHASE_ITEM_TARGET_SOURCE {
  USER = 'user'
}

export const PURCHASED_ITEM_SUCCESS_CHANNEL = 'PURCHASED_ITEM_SUCCESS_CHANNEL';

export const OVER_PRODUCT_STOCK = 'OVER_PRODUCT_STOCK';
export const ITEM_NOT_PURCHASED = 'ITEM_NOT_PURCHASED';
export const ITEM_NOT_FOR_SALE = 'ITEM_NOT_FOR_SALE';
