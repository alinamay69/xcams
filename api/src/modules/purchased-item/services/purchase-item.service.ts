import { Injectable, Inject, forwardRef, BadRequestException } from '@nestjs/common';
import { UserDto } from 'src/modules/user/dtos';
import {
  EntityNotFoundException,
  QueueEventService,
  QueueEvent
} from 'src/kernel';
import { EVENT, ROLE } from 'src/kernel/constants';
import { Model } from 'mongoose';
import { ObjectId } from 'mongodb';
import {
  ProductService,
  GalleryService
} from 'src/modules/performer-assets/services';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { PerformerService } from 'src/modules/performer/services';
import { PRODUCT_TYPE } from 'src/modules/performer-assets/constants';
import { VideoModel } from 'src/modules/performer-assets/models';
import { PurchaseItemModel } from 'src/modules/purchased-item/models';
import { PERFORMER_VIDEO_MODEL_PROVIDER } from 'src/modules/performer-assets/providers';
import { ConversationService } from 'src/modules/message/services';
import { STREAM_GOAL_CHANNEL } from 'src/modules/stream/constant';
import { GiftService } from 'src/modules/gift/services/gift.service';
import { CROWDFUNDING_MODEL_PROVIDER } from "src/modules/crowdfunding/providers";
import { CrouwdfundingModel } from "src/modules/crowdfunding/models";
import { PerformerScheduleService } from 'src/modules/performer-schedule/services';
import { BiddingGalleryService } from 'src/modules/auction/services/bidding-gallery.service';
import { BiddingProductService, BiddingVideoService } from 'src/modules/auction/services';
import { StreamPeekInService } from 'src/modules/stream/services';
import { PurchaseProductsPayload, SendContributePayload, SendGiftPayload, SendTipsPayload } from '../payloads';
import {
  ItemHaveBoughtException,
  ItemNotForSaleException,
  NotEnoughMoneyException,
  OverProductStockException
} from '../exceptions';
import {
  PURCHASE_ITEM_TYPE,
  PURCHASE_ITEM_TARGET_TYPE,
  PURCHASED_ITEM_SUCCESS_CHANNEL,
  PURCHASE_ITEM_STATUS
} from '../constants';
import { PURCHASE_ITEM_MODEL_PROVIDER } from '../providers';


@Injectable()
export class PurchaseItemService {
  constructor(
    @Inject(PURCHASE_ITEM_MODEL_PROVIDER)
    private readonly PaymentTokenModel: Model<PurchaseItemModel>,
    @Inject(PERFORMER_VIDEO_MODEL_PROVIDER)
    private readonly videoModel: Model<VideoModel>,
    @Inject(forwardRef(() => QueueEventService))
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => ProductService))
    private readonly productService: ProductService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => GalleryService))
    private readonly galleryService: GalleryService,
    @Inject(forwardRef(() => SettingService))
    private readonly settingService: SettingService,
    @Inject(forwardRef(() => ConversationService))
    private readonly conversationService: ConversationService,
    @Inject(forwardRef(() => GiftService))
    private readonly giftService: GiftService,
    @Inject(CROWDFUNDING_MODEL_PROVIDER)
    private readonly crouwdfundingModel: Model<CrouwdfundingModel>,
    @Inject(forwardRef(() => PerformerScheduleService))
    private readonly performerScheduleService: PerformerScheduleService,
    @Inject(forwardRef(() => BiddingGalleryService))
    private readonly biddingGalleryService: BiddingGalleryService,
    @Inject(forwardRef(() => BiddingVideoService))
    private readonly biddingVideoService: BiddingVideoService,
    @Inject(forwardRef(() => BiddingProductService))
    private readonly biddingProductService: BiddingProductService,
    @Inject(forwardRef(() => StreamPeekInService))
    private readonly streamPeekInService: StreamPeekInService
  ) { }

  public async findById(id: string | ObjectId) {
    return this.PaymentTokenModel.findById(id);
  }

  public async purchaseProduct(
    id: string | ObjectId,
    user: UserDto,
    payload: PurchaseProductsPayload
  ) {
    const product = await this.productService.getDetails(id);
    if (!product) throw new EntityNotFoundException();

    let transaction =
      product.type === PRODUCT_TYPE.DIGITAL &&
      (await this.PaymentTokenModel.findOne({
        sourceId: user._id,
        targetId: product._id,
        status: PURCHASE_ITEM_STATUS.SUCCESS,
        type: PURCHASE_ITEM_TYPE.PRODUCT
      }));
    if (transaction) {
      throw new ItemHaveBoughtException();
    }

    const quantity = payload?.quantity || 1;
    const purchaseToken =
      product.type === PRODUCT_TYPE.DIGITAL
        ? product.token
        : product.token * quantity;
    if (user.balance < purchaseToken) throw new NotEnoughMoneyException();

    if (product.type === PRODUCT_TYPE.PHYSICAL && quantity > product.stock) {
      throw new OverProductStockException();
    }

    // if (user.balance < product.token) throw new NotEnoughMoneyException();

    transaction = new this.PaymentTokenModel({
      source: 'user',
      sourceId: user._id,
      target: PURCHASE_ITEM_TARGET_TYPE.PRODUCT,
      targetId: product._id,
      sellerId: product.performerId,
      type: PURCHASE_ITEM_TYPE.PRODUCT,
      totalPrice: purchaseToken,
      originalPrice: purchaseToken,
      name: product.name,
      description: `Purchase product ${product.name} (x${quantity})`,
      quantity,
      payBy: 'token', // redundant
      extraInfo: payload,
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    await transaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      })
    );

    return transaction;
  }

  public async purchaseAuctionProducts(productId: ObjectId, user: UserDto) {
    const product = await this.productService.findById(productId);
    if (!product) throw new EntityNotFoundException();

    // eslint-disable-next-line prefer-const
    let [transaction, maxPrice] = await Promise.all([
      this.PaymentTokenModel.findOne({
        sourceId: user._id,
        targetId: product._id,
        status: PURCHASE_ITEM_STATUS.SUCCESS
      }),
      this.biddingProductService.getMaxPrice(product._id)
    ]);

    if (user.balance < maxPrice) throw new NotEnoughMoneyException();

    transaction = new this.PaymentTokenModel({
      source: 'user',
      sourceId: user._id,
      target: PURCHASE_ITEM_TARGET_TYPE.PRODUCT,
      targetId: product._id,
      sellerId: product.performerId,
      type: PURCHASE_ITEM_TYPE.AUCTION_PRODUCT,
      totalPrice: maxPrice,
      originalPrice: maxPrice,
      name: product.name,
      description: `Purchase auction product - "${product.name}"`,
      quantity: 1,
      extraInfo: user,
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    await transaction.save();

    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      })
    );

    return { ok: true };
  }

  public async purchaseVideo(id: string | ObjectId, user: UserDto) {
    const video = await this.videoModel.findOne({ _id: id });
    if (!video) {
      throw new EntityNotFoundException();
    }

    if (!video.isSaleVideo) {
      throw new ItemNotForSaleException();
    }

    let transaction = await this.PaymentTokenModel.findOne({
      sourceId: user._id,
      targetId: video._id,
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    if (transaction) {
      throw new ItemHaveBoughtException();
    }

    if (user.balance < video.token) throw new NotEnoughMoneyException();
    transaction = new this.PaymentTokenModel({
      source: 'user',
      sourceId: user._id,
      target: PURCHASE_ITEM_TARGET_TYPE.VIDEO,
      targetId: video._id,
      sellerId: video.performerId,
      type: PURCHASE_ITEM_TYPE.SALE_VIDEO,
      totalPrice: video.token,
      originalPrice: video.token,
      name: video.title,
      description: `Purchase video ${video.title}`,
      quantity: 1,
      payBy: 'token', // redundant
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    await transaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      })
    );
    return transaction;
  }

  public async purchaseAuction(id: string | ObjectId, user: UserDto) {
    const video = await this.videoModel.findOne({ _id: id });

    // eslint-disable-next-line prefer-const
    let [transaction, maxPrice] = await Promise.all([
      this.PaymentTokenModel.findOne({
        sourceId: user._id,
        targetId: video._id,
        status: PURCHASE_ITEM_STATUS.SUCCESS
      }),
      this.biddingVideoService.getMaxPrice(video._id)
    ]);

    if (user.balance < video.token) throw new NotEnoughMoneyException();
    transaction = new this.PaymentTokenModel({
      source: 'user',
      sourceId: user._id,
      target: PURCHASE_ITEM_TARGET_TYPE.VIDEO,
      targetId: video._id,
      sellerId: video.performerId,
      type: PURCHASE_ITEM_TYPE.AUCTION_VIDEO,
      totalPrice: maxPrice,
      originalPrice: maxPrice,
      name: video.title,
      description: `Purchase video ${video.title}`,
      quantity: 1,
      payBy: 'token', // redundant
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    await transaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      })
    );
    return transaction;
  }

  public async buyPhotoGallery(id: string | ObjectId, user: UserDto) {
    const gallery = await this.galleryService.findById(id);
    if (!gallery) {
      throw new EntityNotFoundException();
    }

    if (!gallery.isSale) {
      throw new ItemNotForSaleException();
    }

    let transaction = await this.PaymentTokenModel.findOne({
      sourceId: user._id,
      targetId: gallery._id,
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    if (transaction) {
      throw new ItemHaveBoughtException();
    }

    if (user.balance < gallery.token) throw new NotEnoughMoneyException();
    transaction = new this.PaymentTokenModel({
      source: 'user',
      sourceId: user._id,
      target: PURCHASE_ITEM_TARGET_TYPE.PHOTO,
      targetId: gallery._id,
      sellerId: gallery.performerId,
      type: PURCHASE_ITEM_TYPE.PHOTO,
      totalPrice: gallery.token,
      originalPrice: gallery.token,
      name: gallery.name,
      description: `Purchase gallery ${gallery.name}`,
      quantity: 1,
      payBy: 'token', // redundant
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    await transaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      })
    );
    return transaction;
  }

  public async buyPhotoGalleryAuction(id: string | ObjectId, user: UserDto) {
    const gallery = await this.galleryService.findById(id);
    if (!gallery) {
      throw new EntityNotFoundException();
    }
    // eslint-disable-next-line prefer-const
    let [transaction, maxPrice] = await Promise.all([
      this.PaymentTokenModel.findOne({
        sourceId: user._id,
        targetId: gallery._id,
        status: PURCHASE_ITEM_STATUS.SUCCESS
      }),
      this.biddingGalleryService.getMaxPrice(gallery._id)
    ]);

    if (user.balance < gallery.token) throw new NotEnoughMoneyException();
    transaction = new this.PaymentTokenModel({
      source: 'user',
      sourceId: user._id,
      target: PURCHASE_ITEM_TARGET_TYPE.PHOTO,
      targetId: gallery._id,
      sellerId: gallery.performerId,
      type: PURCHASE_ITEM_TYPE.AUCTION_GALLERY,
      totalPrice: maxPrice,
      originalPrice: maxPrice,
      name: gallery.name,
      description: `Purchase gallery ${gallery.name}`,
      quantity: 1,
      payBy: 'token', // redundant
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    await transaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      })
    );
    return transaction;
  }

  async sendTips(user: UserDto, performerId: string, payload: SendTipsPayload) {
    const performer = await this.performerService.findById(performerId);
    if (!performer) {
      throw new EntityNotFoundException();
    }

    // if (!performer.isOnline) {
    //   throw new PerformerOfflineException();
    // }

    if (user.balance < payload.token) {
      throw new BadRequestException('The selected tipping amount is more than your account token balance');
    }

    const paymentTransaction = new this.PaymentTokenModel();
    paymentTransaction.originalPrice = payload.token;
    paymentTransaction.totalPrice = payload.token;
    paymentTransaction.source = ROLE.USER;
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = PURCHASE_ITEM_TARGET_TYPE.TIP;
    paymentTransaction.sellerId = performer._id;
    paymentTransaction.targetId = new ObjectId(payload.conversationId);
    paymentTransaction.type = PURCHASE_ITEM_TYPE.TIP;
    paymentTransaction.name = 'tip';
    paymentTransaction.status = PURCHASE_ITEM_STATUS.SUCCESS;
    await paymentTransaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: paymentTransaction
      })
    );

    await this.queueEventService.publish(
      new QueueEvent({
        channel: STREAM_GOAL_CHANNEL,
        eventName: EVENT.CREATED,
        data: {
          token: paymentTransaction.totalPrice,
          performerId: performer._id,
          conversationId: paymentTransaction.targetId
        }
      })
    );

    return paymentTransaction;
  }

  async sendTokenContribute(user: UserDto, performerId: string, payload: SendContributePayload) {
    if (user.balance < payload.token) {
      throw new BadRequestException('The selected contribution amount is more than your account token balance');
    }

    const crowdfunding = await this.crouwdfundingModel.findOne({ _id: payload.crowdfundfingId })

    if (!crowdfunding) {
      throw new EntityNotFoundException();
    }

    const paymentTransaction = new this.PaymentTokenModel();
    paymentTransaction.originalPrice = payload.token;
    paymentTransaction.totalPrice = payload.token;
    paymentTransaction.source = ROLE.USER;
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = PURCHASE_ITEM_TARGET_TYPE.CONTRIBUTE;
    paymentTransaction.sellerId = crowdfunding.performerId;
    paymentTransaction.targetId = crowdfunding._id;
    paymentTransaction.type = PURCHASE_ITEM_TYPE.CONTRIBUTE;
    paymentTransaction.name = 'contribute';
    paymentTransaction.status = PURCHASE_ITEM_STATUS.SUCCESS;
    await paymentTransaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: paymentTransaction
      })
    );

    await this.crouwdfundingModel.updateOne(
      { _id: crowdfunding._id },
      {
        $inc: { remainingToken: payload.token },
        $push: { contributes: user._id }
      }
    )

    return paymentTransaction;
  }

  public async sendPaidToken(user: UserDto, conversationId: string | ObjectId) {

    const conversation = await this.conversationService.findById(
      conversationId
    );
    if (!conversation) {
      throw new EntityNotFoundException();
    }

    const { type, recipients } = conversation;
    const data = recipients.find(
      (recipient) => recipient.source === 'performer'
    );
    const performerId = conversation.performerId || data?.sourceId;
    const performer =
      performerId && (await this.performerService.findById(performerId));
    if (!performer) {
      throw new EntityNotFoundException();
    }

    let token: number;
    let key: string;
    switch (conversation.type) {
      case 'stream_group':
        token = performer.groupCallPrice;
        key = SETTING_KEYS.GROUP_CHAT_DEFAULT_PRICE;
        break;
      case 'stream_private':
        token = performer.privateCallPrice;
        key = SETTING_KEYS.PRIVATE_C2C_PRICE;
        break;
      case 'private':
        if (performer?.tokenPerMessage > 0) {
          token = performer.tokenPerMessage
        } else {
          key = SETTING_KEYS.TOKEN_PER_MESSAGE;
        }
        break;
      default:
        key = SETTING_KEYS.PRIVATE_C2C_PRICE;
        break;
    }

    if (typeof token === 'undefined') {
      token = (await this.settingService.getKeyValue(key)) || 0;
    }

    if (user.balance < token) {
      throw new NotEnoughMoneyException();
    }
    const paymentTransaction = new this.PaymentTokenModel();
    paymentTransaction.originalPrice = token;
    paymentTransaction.totalPrice = token;
    paymentTransaction.source = ROLE.USER;
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = type;
    paymentTransaction.sellerId = performerId;
    paymentTransaction.targetId = conversation._id;
    paymentTransaction.type = type;
    paymentTransaction.name = type;
    paymentTransaction.status = PURCHASE_ITEM_STATUS.SUCCESS;
    await paymentTransaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: paymentTransaction
      })
    );
    return paymentTransaction;
  }

  async sendGift(user: UserDto, id: string, payload: SendGiftPayload) {
    // const performer = await this.performerService.findById(performerId);
    // if (!performer) {
    //   throw new EntityNotFoundException();
    // }

    // if (!performer.isOnline) {
    //   throw new PerformerOfflineException();
    // }

    const gift = await this.giftService.findById(id);
    if (!gift) {
      throw new EntityNotFoundException();
    }

    if (user.balance < Number(gift.price)) {
      throw new BadRequestException('The selected tipping amount is more than your account token balance');
    }

    const paymentTransaction = new this.PaymentTokenModel();
    paymentTransaction.originalPrice = Number(gift.price);
    paymentTransaction.totalPrice = Number(gift.price);
    paymentTransaction.source = ROLE.USER;
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = PURCHASE_ITEM_TARGET_TYPE.GIFT;
    paymentTransaction.sellerId = gift.performerId;
    paymentTransaction.targetId = new ObjectId(payload.conversationId);
    paymentTransaction.type = PURCHASE_ITEM_TYPE.GIFT;
    paymentTransaction.name = 'gift';
    paymentTransaction.status = PURCHASE_ITEM_STATUS.SUCCESS;
    await paymentTransaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: paymentTransaction
      })
    );
    return paymentTransaction;
  }

  public async purchaseEventPass(id: string | ObjectId, user: UserDto) {
    const eventPass = await this.performerScheduleService.findOne({ _id: id });
    if (!eventPass) {
      throw new EntityNotFoundException();
    }

    if (!eventPass.isPrivate) {
      throw new ItemNotForSaleException();
    }

    let transaction = await this.PaymentTokenModel.findOne({
      sourceId: user._id,
      targetId: eventPass._id,
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    if (transaction) {
      throw new ItemHaveBoughtException();
    }

    if (user.balance < eventPass.price) throw new NotEnoughMoneyException();
    transaction = new this.PaymentTokenModel({
      source: 'user',
      sourceId: user._id,
      target: PURCHASE_ITEM_TARGET_TYPE.EVENT_PASS,
      targetId: eventPass._id,
      sellerId: eventPass.performerId,
      type: PURCHASE_ITEM_TYPE.EVENT_PASS,
      totalPrice: eventPass.price,
      originalPrice: eventPass.price,
      name: eventPass.title,
      description: `Purchase Event Pass ${eventPass.title}`,
      quantity: 1,
      payBy: 'token', // redundant
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    await transaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      })
    );
    return transaction;
  }

  public async peekIn(user: UserDto, id: string) {
    const stream = await this.streamPeekInService.getDetails(id, user._id);
    if (user.balance < stream.token) {
      throw new NotEnoughMoneyException();
    }
    const paymentTransaction = new this.PaymentTokenModel();
    paymentTransaction.originalPrice = stream.token;
    paymentTransaction.totalPrice = stream.token;
    paymentTransaction.source = ROLE.USER;
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = PURCHASE_ITEM_TARGET_TYPE.PRIVATE;
    paymentTransaction.sellerId = stream.performerId;
    paymentTransaction.targetId = stream._id;
    paymentTransaction.type = PURCHASE_ITEM_TYPE.PEEK_IN;
    paymentTransaction.name = PURCHASE_ITEM_TYPE.PEEK_IN;
    paymentTransaction.status = PURCHASE_ITEM_STATUS.SUCCESS;
    await paymentTransaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: paymentTransaction
      })
    );
    return paymentTransaction;
  }

  public async purchaseCustomVideo(id: string | ObjectId, user: UserDto) {
    const video = await this.videoModel.findOne({ _id: id });
    if (!video) {
      throw new EntityNotFoundException();
    }

    if (!video.isSaleVideo) {
      throw new ItemNotForSaleException();
    }

    let transaction = await this.PaymentTokenModel.findOne({
      sourceId: user._id,
      targetId: video._id,
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    if (transaction) {
      throw new ItemHaveBoughtException();
    }

    if (user.balance < video.token) throw new NotEnoughMoneyException();
    transaction = new this.PaymentTokenModel({
      source: 'user',
      sourceId: user._id,
      target: PURCHASE_ITEM_TARGET_TYPE.CUSTOM_VIDEO,
      targetId: video._id,
      sellerId: video.performerId,
      type: PURCHASE_ITEM_TYPE.CUSTOM_VIDEO,
      totalPrice: video.token,
      originalPrice: video.token,
      name: video.title,
      description: `Purchase custom video ${video.title}`,
      quantity: 1,
      payBy: 'token', // redundant
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    await transaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PURCHASED_ITEM_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      })
    );
    return transaction;
  }
}
