/* eslint-disable camelcase */
import {
  Injectable,
  Inject,
  forwardRef
} from '@nestjs/common';
import { UserDto } from 'src/modules/user/dtos';
import {
  EntityNotFoundException, ForbiddenException, QueueEvent, QueueEventService
} from 'src/kernel';
import { Model } from 'mongoose';
import { ObjectId } from 'mongodb';
import { TokenPackageService } from 'src/modules/token-package/services';
import { PerformerService } from 'src/modules/performer/services';
import { UserService } from 'src/modules/user/services';
import { EVENT } from 'src/kernel/constants';
import { PerformerDto } from 'src/modules/performer/dtos';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { SettingService } from 'src/modules/settings';
import { ProductService } from 'src/modules/performer-assets/services';
import { OrderModel } from '../models';
import { ORDER_MODEL_PROVIDER } from '../providers';
import { ORDER_STATUS, DELIVERY_STATUS, PRODUCT_TYPE, PAYMENT_STATUS, ORDER_UPDATE_CHANNEL, PAYMENT_TYPE, SUBSCRIPTION_TYPE } from '../constants';
import { OrderDto } from '../dtos';
import { OrderUpdatePayload } from '../payloads/order-update.payload';
import { SubscribeSnapchatPayload } from '../payloads/subscribe-snapchat.payload';
import { PurchaseProductsPayload, SubscribePerformerPayload } from '../payloads';
import { SubscribeAdminPayload } from '../payloads/subscribe-admin.payload';
import { DifferentPerformerException } from '../exceptions';

@Injectable()
export class OrderService {
  constructor(
    @Inject(ORDER_MODEL_PROVIDER)
    private readonly Order: Model<OrderModel>,
    @Inject(forwardRef(() => TokenPackageService))
    private readonly tokenService: TokenPackageService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly queueEventService: QueueEventService,
    private readonly settingService: SettingService,
    private readonly productService: ProductService
  ) { }

  public async createTokenOrderFromPayload(packageId: string | ObjectId, user: UserDto, orderStatus = ORDER_STATUS.CREATED) {
    const packageToken = await this.tokenService.findById(packageId);
    if (!packageToken) throw new EntityNotFoundException();

    const orderNumber = `TP${new Date().getTime()}`;
    const order = new this.Order({
      orderNumber,
      // buyer ID
      buyerId: user._id,
      buyerSource: 'user',
      sellerId: null,
      sellerSource: 'system',
      type: PRODUCT_TYPE.TOKEN,
      productType: PRODUCT_TYPE.TOKEN,
      productId: packageToken._id,
      name: packageToken.name,
      description: `${packageToken.price.toFixed(2)} for ${packageToken.tokens} tokens`,
      unitPrice: packageToken.price,
      quantity: 1,
      originalPrice: packageToken.price,
      totalPrice: packageToken.price,
      status: orderStatus,
      deliveryStatus: DELIVERY_STATUS.CREATED,
      deliveryAddress: '',
      paymentStatus: PAYMENT_STATUS.PENDING,
      payBy: 'money',
      couponInfo: null,
      shippingCode: null,
      extraInfo: null
    });

    return order.save();
  }

  public async createForSnapchatSubscription(
    payload: SubscribeSnapchatPayload,
    user: UserDto,
    buyerSource = 'user',
    orderStatus = ORDER_STATUS.CREATED
  ) {
    const { performerId } = payload;
    const performer = await this.performerService.findById(performerId);
    if (!performer) {
      throw new EntityNotFoundException();
    }
    const price = performer.monthlySnapchatSubscription;
    const orderNumber = `TP${new Date().getTime()}`;
    const name = `Monthly Snapchat subscription for ${performer.username}`;


    const order = new this.Order({
      buyerId: user._id,
      buyerSource,
      sellerId: performerId,
      sellerSource: 'performer',
      type: PAYMENT_TYPE.MONTHLY_SNAPCHAT_SUBSCRIPTION,
      description: `${price.toFixed(2)} to buy monthly Snapchat subscription for ${performer.username}`,
      orderNumber,
      paymentGateway: payload.gateway,
      name,
      postalCode: '',
      quantity: 1,
      totalPrice: price,
      couponInfo: null,
      payBy: 'money',
      status: orderStatus,
      deliveryStatus: DELIVERY_STATUS.CREATED,
      deliveryAddress: '',
      paymentStatus: PAYMENT_STATUS.PENDING,
      unitPrice: price,
      originalPrice: price,
      shippingCode: null,
      extraInfo: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    return order.save();
  }

  public async createForPerformerSubscription(
    payload: SubscribePerformerPayload,
    user: UserDto,
    buyerSource = 'user',
    orderStatus = ORDER_STATUS.CREATED
  ) {
    const { performerId, type } = payload;
    const performer = await this.performerService.findById(performerId);
    if (!performer) {
      throw new EntityNotFoundException();
    }
    let price = 0;
    if(type === SUBSCRIPTION_TYPE.MONTHLY) {
      price = performer.monthlyPrice
    } else if (type === SUBSCRIPTION_TYPE.YEARLY) {
      price = performer.yearlyPrice
    } else if (type === SUBSCRIPTION_TYPE.PLATINUM_MONTHLY) {
      price = performer.platinumMonthlyPrice
    } else if (type === SUBSCRIPTION_TYPE.PLATINUM_YEARLY) {
      price = performer.platinumYearlyPrice
    } else if (type === SUBSCRIPTION_TYPE.DIAMOND_MONTHLY) {
      price = performer.diamondMonthlyPrice
    } else if (type === SUBSCRIPTION_TYPE.DIAMOND_YEARLY) {
      price = performer.diamondYearlyPrice
    }
    
    const orderNumber = `TP${new Date().getTime()}`;
    let name = '';
    if(type === SUBSCRIPTION_TYPE.MONTHLY) {
      name = `Monthly subscription for ${performer.username}`
    } else if (type === SUBSCRIPTION_TYPE.YEARLY) {
      name = `Yearly subscription for ${performer.username}`
    } else if (type === SUBSCRIPTION_TYPE.PLATINUM_MONTHLY) {
      name = `Platinum subscription for ${performer.username}`
    } else if (type === SUBSCRIPTION_TYPE.PLATINUM_YEARLY) {
      name = `Platinum Yearly subscription for ${performer.username}`
    } else if (type === SUBSCRIPTION_TYPE.DIAMOND_MONTHLY) {
      name = `Diamond Yearly subscription for ${performer.username}`
    } else if (type === SUBSCRIPTION_TYPE.DIAMOND_YEARLY) {
      name = `Diamond Yearly subscription for ${performer.username}`
    }

    const description = name;
    let paymentType = '';
    if(type === SUBSCRIPTION_TYPE.MONTHLY) {
      paymentType =PAYMENT_TYPE.MONTHLY_SUBSCRIPTION
    } else if (type === SUBSCRIPTION_TYPE.YEARLY) {
      paymentType = PAYMENT_TYPE.YEARLY_SUBSCRIPTION
    } else if (type === SUBSCRIPTION_TYPE.PLATINUM_MONTHLY) {
      paymentType = PAYMENT_TYPE.PLATINUM_MONTHLY_SUBSCRIPTION
    } else if (type === SUBSCRIPTION_TYPE.PLATINUM_YEARLY) {
      paymentType = PAYMENT_TYPE.PLATINUM_YEARLY_SUBSCRIPTION
    } else if (type === SUBSCRIPTION_TYPE.DIAMOND_MONTHLY) {
      paymentType = PAYMENT_TYPE.DIAMOND_MONTHLY_SUBSCRIPTION
    } else if (type === SUBSCRIPTION_TYPE.DIAMOND_YEARLY) {
      paymentType = PAYMENT_TYPE.DIAMOND_YEARLY_SUBSCRIPTION
    }

    const order = new this.Order({
      buyerId: user._id,
      buyerSource,
      sellerId: performerId,
      sellerSource: 'performer',
      type: paymentType,
      description,
      orderNumber,
      paymentGateway: payload.gateway,
      name,
      postalCode: '',
      quantity: 1,
      totalPrice: price,
      couponInfo: null,
      payBy: 'money',
      status: orderStatus,
      deliveryStatus: DELIVERY_STATUS.CREATED,
      deliveryAddress: '',
      paymentStatus: PAYMENT_STATUS.PENDING,
      unitPrice: price,
      originalPrice: price,
      shippingCode: null,
      extraInfo: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    return order.save();
  }

  public async createForAdminSubscription(
    payload: SubscribeAdminPayload,
    performer: PerformerDto,
    buyerSource = 'performer',
    orderStatus = ORDER_STATUS.CREATED
  ) {
    const { type, tierId } = payload;
    const tierSubscriptions = await this.settingService.getKeyValue(SETTING_KEYS.TIER_SUBSCRIPTIONS)
    const subscription = tierSubscriptions.find((t) => t.id === tierId)
    
    let price = 0;
    if(type === SUBSCRIPTION_TYPE.MONTHLY) {
      price = subscription.monthlyPrice
    } else if (type === SUBSCRIPTION_TYPE.YEARLY) {
      price = subscription.yearlyPrice
    } 
    
    const orderNumber = `TP${new Date().getTime()}`;
    let name = '';
    if(type === SUBSCRIPTION_TYPE.MONTHLY) {
      name = `Monthly subscription for admin`
    } else if (type === SUBSCRIPTION_TYPE.YEARLY) {
      name = `Yearly subscription for admin`
    } 

    const description = name;
    let paymentType = '';
    if(type === SUBSCRIPTION_TYPE.MONTHLY) {
      paymentType =PAYMENT_TYPE.MONTHLY_SUBSCRIPTION
    } else if (type === SUBSCRIPTION_TYPE.YEARLY) {
      paymentType = PAYMENT_TYPE.YEARLY_SUBSCRIPTION
    }
    
    const order = new this.Order({
      buyerId: performer._id,
      buyerSource,
      sellerSource: 'system',
      type: paymentType,
      description,
      orderNumber,
      paymentGateway: payload.gateway,
      name,
      postalCode: '',
      quantity: 1,
      totalPrice: price,
      couponInfo: null,
      payBy: 'money',
      status: orderStatus,
      deliveryStatus: DELIVERY_STATUS.CREATED,
      deliveryAddress: '',
      paymentStatus: PAYMENT_STATUS.PENDING,
      unitPrice: price,
      originalPrice: price,
      shippingCode: null,
      extraInfo: {
        ...subscription,
        type: 'system'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    });
  
    return order.save();
  }

  public async findById(id): Promise<OrderDto> {
    const item = await this.Order.findById(id);
    return item ? new OrderDto(item.toObject()) : null;
  }

  public async findByIds(ids): Promise<OrderDto[]> {
    const items = await this.Order.find({ _id: { $in: ids } });
    return items.map(i => new OrderDto(i));
  }

  public async getDetails(id: string | ObjectId | OrderDto): Promise<OrderDto> {
    const order = id instanceof OrderDto ? id : await this.findById(id);
    if (!order) throw new EntityNotFoundException();

    // map info of seller, buyer and product info if have
    if (order.sellerSource === 'performer') {
      const performer = await this.performerService.findById(order.sellerId);
      order.sellerInfo = performer?.toResponse();
    }
    const user = await this.userService.findById(order.buyerId);
    const dto = new UserDto(user).toResponse(true);
    order.buyerInfo = {
      _id: user._id,
      username: user.username,
      badgingColor: dto.badgingColor
    };

    return order;
  }

  public async update(id: string | ObjectId, payload: OrderUpdatePayload) {
    const order = await this.Order.findById(id);
    const oldDeliveryStatus = order.deliveryStatus;
    if (payload.deliveryStatus) order.deliveryStatus = payload.deliveryStatus;
    if (payload.shippingCode) order.shippingCode = payload.shippingCode;
    await order.save();

    await this.queueEventService.publish(
      new QueueEvent({
        channel: ORDER_UPDATE_CHANNEL,
        eventName: EVENT.UPDATED,
        data: {
          oldValue: {
            deliveryStatus: oldDeliveryStatus
          },
          newValue: new OrderDto(order)
        }
      })
    );
    return order;
  }

  public async findDetailsByQuery(payload: any) {
    const data = await this.Order.find(payload);
    return data;
  }

  public async createOrderForm(
    payload: PurchaseProductsPayload,
    user: UserDto,
    options: any
  ) {
    const { paymentGateway, buyerSource } = options;
    const { products } = payload;
    const productIds = payload.products.map((p) => p._id);
    const prods = await this.productService.findByIds(productIds);

    if (!products.length || !prods.length) {
      throw new EntityNotFoundException();
    }

    if (options.auctionProduct) {
      if (prods[0].isAuction && !options.auctionProduct) {
        throw new ForbiddenException();
      }
    }
    const checkSamePerformerProducts = prods.filter(
      (p) => p.performerId?.toString() === prods[0].performerId?.toString()
    );
    
    if (checkSamePerformerProducts.length !== prods.length) {
      throw new DifferentPerformerException();
    }

    const { performerId } = prods[0];
    const performer = await this.performerService.findById(performerId);
    if (!performer) {
      throw new EntityNotFoundException();
    }
    
    const order = new this.Order({
      buyerId: user._id,
      buyerSource,
      sellerId: performerId,
      sellerSource: 'performer',
      type: PAYMENT_TYPE.MONTHLY_SNAPCHAT_SUBSCRIPTION,
      description: `${prods[0].token.toFixed(2)} to buy ${performer.username}'s products`,
      paymentGateway,
      name: prods[0].name,
      postalCode: '',
      quantity: 1,
      totalPrice: prods[0].token,
      couponInfo: null,
      payBy: 'money',
      status: ORDER_STATUS.CREATED,
      deliveryStatus: DELIVERY_STATUS.CREATED,
      deliveryAddress: '',
      paymentStatus: PAYMENT_STATUS.PENDING,
      unitPrice: prods[0].token,
      originalPrice: prods[0].token,
      shippingCode: null,
      extraInfo: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    return order.save();
  }
}
