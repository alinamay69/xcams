export const PAYMENT_STATUS = {
  PENDING: 'pending',
  SUCCESS: 'success',
  CANCELLED: 'cancelled'
};

export const PAYMENT_PAYPAL_STATUS = {
  CREATED: 'created',
  FAIL: 'fail',
  APPROVED: 'approved'
};

export const PAYMENT_GATEWAY = {
  CCBILL: 'ccbill',
  EPOCH: 'epoch',
  PAYPAL: 'paypal'
}

export const PAYMENT_TYPE = {
  MONTHLY_SUBSCRIPTION: 'monthly_subscription',
  YEARLY_SUBSCRIPTION: 'yearly_subscription',
  PLATINUM_MONTHLY_SUBSCRIPTION: 'platinum_monthly_subscription',
  PLATINUM_YEARLY_SUBSCRIPTION: 'platinum_yearly_subscription',
  DIAMOND_MONTHLY_SUBSCRIPTION: 'diamond_monthly_subscription',
  DIAMOND_YEARLY_SUBSCRIPTION: 'diamond_yearly_subscription',
  SALE_VIDEO: 'sale_video',
  PRODUCT: 'product',
  TOKEN: 'token',
  MONTHLY_SNAPCHAT_SUBSCRIPTION: 'monthly_snapchat_subscription'
};
export const PAYMENT_TARGET_TYPE = {
  PERFORMER: 'performer',
  PRODUCT: 'product',
  VIDEO: 'video',
  TOKEN: 'token'
};

export const SUBSCRIPTION_TYPE = {
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
  PLATINUM_MONTHLY: 'platinum_monthly',
  PLATINUM_YEARLY: 'platinum_yearly',
  DIAMOND_MONTHLY: 'diamond_monthly',
  DIAMOND_YEARLY: 'diamond_yearly',
  SYSTEM: 'system'
};

export const PAYMENT_WALLET_CHANNEL = 'PAYMENT_WALLET_CHANNEL';
export const TRANSACTION_SUCCESS_CHANNEL = 'TRANSACTION_SUCCESS_CHANNEL';
export const ORDER_PAID_SUCCESS_CHANNEL = 'ORDER_PAID_SUCCESS_CHANNEL';
export const OVER_PRODUCT_STOCK = 'OVER_PRODUCT_STOCK';
export const DIFFERENT_PERFORMER_PRODUCT = 'DIFFERENT_PERFORMER_PRODUCT';
export const MISSING_CONFIG_PAYMENT_GATEWAY = 'MISSING_CONFIG_PAYMENT_GATEWAY';
export const ORDER_UPDATE_CHANNEL = 'ORDER_UPDATE_CHANNEL';

export const ORDER_STATUS = {
  PROCESSING: 'processing',
  SHIPPING: 'shipping',
  DELIVERED: 'delivered',
  REFUNDED: 'refunded',
  CREATED: 'created',
  PAID: 'paid'
};

export const DELIVERY_STATUS = {
  PROCESSING: 'processing',
  SHIPPING: 'shipping',
  DELIVERED: 'delivered',
  CREATED: 'created',
  REFUNDED: 'refunded'
};

export const PRODUCT_TYPE = {
  MONTHLY_SUBSCRIPTION: 'monthly_subscription',
  YEARLY_SUBSCRIPTION: 'yearly_subscription',
  PLATINUM_MONTHLY_SUBSCRIPTION: 'platinum_monthly_subscription',
  PLATINUM_YEARLY_SUBSCRIPTION: 'platinum_yearly_subscription',
  DIAMOND_MONTHLY_SUBSCRIPTION: 'diamond_monthly_subscription',
  DIAMOND_YEARLY_SUBSCRIPTION: 'diamond_yearly_subscription',
  DIGITAL_PRODUCT: 'digital',
  PHYSICAL_PRODUCT: 'physical',
  SNAPCHAT: 'snapchat',
  TOKEN: 'token'
};

