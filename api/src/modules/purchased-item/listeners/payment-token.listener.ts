import { QueueEvent, QueueEventService } from 'src/kernel';
import { Injectable } from '@nestjs/common';
import { UserService } from 'src/modules/user/services';
import {
  PerformerCommissionService,
  PerformerService
} from 'src/modules/performer/services';
import { EVENT, ROLE } from 'src/kernel/constants';
import { ObjectId } from 'mongodb';
import { SocketUserService } from 'src/modules/socket/services/socket-user.service';
import { SettingService } from 'src/modules/settings/services';
import { CONVERSATION_TYPE, MESSAGE_TYPE } from 'src/modules/message/constants';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { StudioService } from 'src/modules/studio/services';
import { ConversationService } from 'src/modules/message/services';
import { UserDto } from 'src/modules/user/dtos';
import { generateUuid } from 'src/kernel/helpers/string.helper';
import { MailerService } from 'src/modules/mailer';
import { OrderService } from 'src/modules/payment/services';
import { EarningService } from 'src/modules/earning/services/earning.service';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { PurchasedItemDto } from '../dtos';
import {
  PURCHASED_ITEM_SUCCESS_CHANNEL,
  PURCHASE_ITEM_STATUS,
  PURCHASE_ITEM_TYPE
} from '../constants';

const HANDLE_PAYMENT_TOKEN = 'HANDLE_PAYMENT_TOKEN';
const RECEIVED_PAID_TOKEN = 'RECEIVED_PAID_TOKEN';

@Injectable()
export class PaymentTokenListener {
  constructor(
    private readonly userService: UserService,
    private readonly performerService: PerformerService,
    private readonly queueEventService: QueueEventService,
    private readonly socketUserService: SocketUserService,
    private readonly settingService: SettingService,
    private readonly performerCommission: PerformerCommissionService,
    private readonly studioService: StudioService,
    private readonly conversationService: ConversationService,
    private readonly mailerService: MailerService,
    private readonly orderService: OrderService,
    private readonly earningService: EarningService,
    private readonly subscriptionService: SubscriptionService
  ) {
    this.queueEventService.subscribe(
      PURCHASED_ITEM_SUCCESS_CHANNEL,
      HANDLE_PAYMENT_TOKEN,
      this.handler.bind(this)
    );
  }

  async handler(event: QueueEvent) {
    const { eventName } = event;
    const transaction: PurchasedItemDto = event.data;
    const { status } = transaction;
    let performerId = '';
    let sourceId = '';
    let source = '';


    // just support performer item on this time
    const order = await this.orderService.findById(transaction.orderId)
    if (order) {
      performerId = order.sellerId
    } else {
      performerId = transaction.sellerId;
    }

    if (this.earningService.checkTransactionType(transaction.type)) {
      source = order.buyerSource;
      sourceId = order.buyerId
    } else {
      source = transaction.source;
      sourceId = transaction.sourceId
    }

    try {
      if (
        eventName !== EVENT.CREATED ||
        status !== PURCHASE_ITEM_STATUS.SUCCESS
      ) {
        return;
      }

      const [owner, performer] = await Promise.all([
        this.getUser(source, sourceId),
        performerId ? await this.performerService.findById(performerId) : null
      ]);

      if (!owner || !performer) return;
      let commission = 0;
      let studioCommision = 0;
      const [
        defaultPerformerCommission,
        defaultStudioCommission,
        performerCommission,
        conversionRate,
        defaultSnapchatCommission
      ] = await Promise.all([
        this.settingService.getKeyValue(SETTING_KEYS.PERFORMER_COMMISSION),
        this.settingService.getKeyValue(SETTING_KEYS.STUDIO_COMMISSION),
        this.performerCommission.findOne({ performerId: performer._id }),
        this.settingService.getKeyValue(SETTING_KEYS.CONVERSION_RATE),
        this.settingService.getKeyValue(SETTING_KEYS.SNAPCHAT_COMMISSION)
      ]);

      const totalPrice = this.earningService.calculateTotalPrice(transaction, conversionRate);
      await this.userService.userRank(performerId, totalPrice, sourceId);

      if (performer.studioId) {
        const studio = await this.studioService.findById(performer.studioId);
        studioCommision = studio.commission || defaultStudioCommission;
        commission = performerCommission?.memberCommission || defaultPerformerCommission;
        switch (transaction.type) {
          case PURCHASE_ITEM_TYPE.GROUP:
            studioCommision =
              studio.groupCallCommission || defaultStudioCommission;
            commission =
              performerCommission?.groupCallCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.PRIVATE:
            studioCommision =
              studio.privateCallCommission || defaultStudioCommission;
            commission =
              performerCommission?.privateCallCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.TIP:
            studioCommision = studio.tipCommission || defaultStudioCommission;
            commission =
              performerCommission?.tipCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.PRODUCT:
            studioCommision =
              studio.productCommission || defaultStudioCommission;
            commission =
              performerCommission?.productCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.PHOTO:
            studioCommision = studio.albumCommission || defaultStudioCommission;
            commission =
              performerCommission?.albumCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.SALE_VIDEO:
            studioCommision = studio.videoCommission || defaultStudioCommission;
            commission =
              performerCommission?.videoCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.GIFT:
            studioCommision = studio.tipCommission || defaultStudioCommission;
            commission =
              performerCommission?.tipCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.EVENT_PASS:
            studioCommision =
              studio.eventPassCommission || defaultStudioCommission;
            commission =
              performerCommission?.eventPassCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.MONTHLY_SUBSCRIPTION:
            studioCommision = defaultStudioCommission;
            commission = defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.YEARLY_SUBSCRIPTION:
            studioCommision = defaultStudioCommission;
            commission = defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.PLATINUM_MONTHLY_SUBSCRIPTION:
            studioCommision = defaultStudioCommission;
            commission = defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.PLATINUM_YEARLY_SUBSCRIPTION:
            studioCommision = defaultStudioCommission;
            commission = defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.DIAMOND_MONTHLY_SUBSCRIPTION:
            studioCommision = defaultStudioCommission;
            commission = defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.DIAMOND_YEARLY_SUBSCRIPTION:
            studioCommision = defaultStudioCommission;
            commission = defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.SNAPCHAT:
            studioCommision =
              studio.snapchatCommission || defaultStudioCommission;
            commission =
              performerCommission?.snapchatCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.CUSTOM_VIDEO:
            studioCommision =
              studio.customVideoCommission || defaultStudioCommission;
            commission =
              performerCommission?.customVideoCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.AUCTION_PRODUCT:
            studioCommision = defaultStudioCommission;
            commission =
              performerCommission?.auctionProductCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.AUCTION_VIDEO:
            studioCommision = defaultStudioCommission;
            commission =
              performerCommission?.auctionVideoCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.AUCTION_GALLERY:
            studioCommision = defaultStudioCommission;
            commission =
              performerCommission?.auctionGalleryCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          case PURCHASE_ITEM_TYPE.PRIVATE_MESSAGE:
            studioCommision = defaultStudioCommission;
            commission =
              performerCommission?.messageCommission ||
              performerCommission?.memberCommission ||
              defaultPerformerCommission;
            break;
          default:
            break;
        }
      } else if (performerCommission) {
        switch (transaction.type) {
          case PURCHASE_ITEM_TYPE.GROUP:
            commission = performerCommission.groupCallCommission;
            break;
          case PURCHASE_ITEM_TYPE.PRIVATE:
            commission = performerCommission.privateCallCommission;
            break;
          case PURCHASE_ITEM_TYPE.TIP:
            commission = performerCommission.tipCommission;
            break;
          case PURCHASE_ITEM_TYPE.PRODUCT:
            commission = performerCommission.productCommission;
            break;
          case PURCHASE_ITEM_TYPE.PHOTO:
            commission = performerCommission.albumCommission;
            break;
          case PURCHASE_ITEM_TYPE.SALE_VIDEO:
            commission = performerCommission.videoCommission;
            break;
          case PURCHASE_ITEM_TYPE.GIFT:
            commission = performerCommission.tipCommission;
            break;
          case PURCHASE_ITEM_TYPE.EVENT_PASS:
            commission = performerCommission.eventPassCommission;
            break;
          case PURCHASE_ITEM_TYPE.CUSTOM_VIDEO:
            commission = performerCommission.customVideoCommission;
            break;
          case PURCHASE_ITEM_TYPE.SNAPCHAT:
            commission = performerCommission.snapchatCommission;
            break;
          case PURCHASE_ITEM_TYPE.AUCTION_PRODUCT:
            commission = performerCommission?.auctionProductCommission;
            break;
          case PURCHASE_ITEM_TYPE.AUCTION_VIDEO:
            commission = performerCommission?.auctionVideoCommission;
            break;
          case PURCHASE_ITEM_TYPE.AUCTION_GALLERY:
            commission = performerCommission?.auctionGalleryCommission;
            break;
          case PURCHASE_ITEM_TYPE.PRIVATE_MESSAGE:
            commission = performerCommission?.messageCommission;
            break;
          default:
            break;
        }
      } else if (transaction.type === PURCHASE_ITEM_TYPE.SNAPCHAT) {
          commission = defaultSnapchatCommission;
        } else
        if (([PURCHASE_ITEM_TYPE.YEARLY_SUBSCRIPTION, PURCHASE_ITEM_TYPE.MONTHLY_SUBSCRIPTION].includes(transaction.type))) {
          commission = 80
        } else
        if (([PURCHASE_ITEM_TYPE.PLATINUM_MONTHLY_SUBSCRIPTION, PURCHASE_ITEM_TYPE.PLATINUM_YEARLY_SUBSCRIPTION].includes(transaction.type))) {
          commission = 85
        } else
        if (([PURCHASE_ITEM_TYPE.DIAMOND_MONTHLY_SUBSCRIPTION, PURCHASE_ITEM_TYPE.DIAMOND_YEARLY_SUBSCRIPTION].includes(transaction.type))) {
          commission = 90
        } else {
          commission = defaultPerformerCommission;
        }
      const grossPrice = performer.studioId ? totalPrice * (studioCommision / 100) : totalPrice;

      const tierSubscriptions = await this.subscriptionService.findActiveSubscription(transaction.sellerId)

      if (tierSubscriptions?.meta?.commission) {
        commission = tierSubscriptions.meta.commission
      }

      const netPrice = grossPrice * (commission / 100);

      const user = await this.userService.findById(transaction.sourceId);

      const message = {
        conversationId: transaction.targetId,
        _id: generateUuid(),
        senderInfo: user,
        token: totalPrice,
        text: `paid ${totalPrice} tokens / minute`,
        type: MESSAGE_TYPE.TIP
      };

      await Promise.all([
        this.performerService.increaseBalance(performer._id, netPrice),
        performer.studioId &&
        this.studioService.increaseBalance(
          performer.studioId,
          (totalPrice * studioCommision) / 100
        ),

        source === ROLE.USER
          ? this.userService.increaseBalance(
            transaction.sourceId,
            totalPrice * -1
          )
          : this.performerService.increaseBalance(
            transaction.sourceId,
            totalPrice * -1
          ),

        transaction &&
        this.socketUserService.emitToRoom(
          this.conversationService.serializeConversation(
            transaction.targetId,
            transaction.type
          ),
          `message_created_conversation_${transaction.targetId}`,
          message
        )
      ]);
      await this.notify(transaction, netPrice);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.log(err);
    }
  }

  async notify(transaction: PurchasedItemDto, netPrice: number) {
    try {
      const { targetId, sourceId, type, totalPrice, sellerId } = transaction;
      let performerId = '';
      const order = await this.orderService.findById(transaction.orderId)
      if (order) {
        performerId = order.sellerId
      } else {
        performerId = transaction.sellerId;
      }
      if (type === PURCHASE_ITEM_TYPE.TIP) {
        const [user, conversation] = await Promise.all([
          this.userService.findById(sourceId),
          targetId && this.conversationService.findById(targetId)
        ]);
        const senderInfo = user && new UserDto(user).toResponse(true);
        const message = {
          conversationId: conversation._id,
          _id: generateUuid(),
          senderInfo,
          token: totalPrice,
          text: `has tipped ${totalPrice} tokens`,
          type: MESSAGE_TYPE.TIP
        };

        await Promise.all([
          conversation &&
          this.socketUserService.emitToRoom(
            this.conversationService.serializeConversation(
              conversation._id,
              conversation.type
            ),
            `message_created_conversation_${conversation._id}`,
            message
          ),
          conversation && conversation.type === CONVERSATION_TYPE.PERFORMER_COMMUNITY &&
          this.socketUserService.emitToUsers(
            conversation.recipients.map(receipent => receipent.sourceId),
            `message_created`,
            message
          ),
          this.socketUserService.emitToUsers(performerId, 'tipped', {
            senderInfo,
            token: totalPrice, netPrice
          })
        ]);
      } else if (type === PURCHASE_ITEM_TYPE.GIFT) {
        const [user, conversation] = await Promise.all([
          this.userService.findById(sourceId),
          targetId && this.conversationService.findById(targetId)
        ]);
        const senderInfo = user && new UserDto(user).toResponse();
        const message = {
          conversationId: conversation._id,
          _id: generateUuid(),
          senderInfo,
          token: totalPrice,
          text: `sent a gift of ${totalPrice} tokens`,
          type: MESSAGE_TYPE.TIP
        };

        await Promise.all([
          conversation &&
          this.socketUserService.emitToRoom(
            this.conversationService.serializeConversation(
              conversation._id,
              conversation.type
            ),
            `message_created_conversation_${conversation._id}`,
            message
          ),
          this.socketUserService.emitToUsers(performerId, 'send-gift', {
            senderInfo,
            token: totalPrice, netPrice
          })
        ]);
      } else if ([PURCHASE_ITEM_TYPE.GROUP, PURCHASE_ITEM_TYPE.PRIVATE].includes(type)) {
        this.socketUserService.emitToUsers(performerId, RECEIVED_PAID_TOKEN, {
          conversationId: targetId,
          token: totalPrice, netPrice
        });
      } else if (type === PURCHASE_ITEM_TYPE.EVENT_PASS) {
        const [user, performer] = await Promise.all([
          this.userService.findById(sourceId),
          this.performerService.findById(performerId)
        ]);

        this.mailerService.send({
          html: `<p>Hi ${performer.username}</p><p>${user.username} have just pay for you event pass</p>`,
          to: performer.email,
          subject: 'New Event Pass Payment'
        });

        this.mailerService.send({
          html: `<p>Hi ${user.username},</p><p>You have successes purchase for ${performer.username} event pass</p>`,
          to: user.email,
          subject: 'Purchase Event Pass Success'
        })

        this.socketUserService.emitToUsers(performerId, 'purchase_media_item_success', {
          transaction,
          token: totalPrice,
          netPrice
        });
      } else if (this.earningService.checkTransactionType(transaction.type)) {
        const [user] = await Promise.all([
          this.userService.findById(order.buyerId)
        ]);
        const senderInfo = user && new UserDto(user).toResponse();
        this.socketUserService.emitToUsers(performerId, 'new_subscription', {
          senderInfo
        });
      } else if (type === PURCHASE_ITEM_TYPE.PRIVATE_MESSAGE) {
        await Promise.all([
          this.socketUserService.emitToUsers(sourceId, 'private_message', {
            type: 'user',
            recipientId: sourceId,
            token: totalPrice
          }),
          this.socketUserService.emitToUsers(sellerId, 'private_message', {
            type: 'performer',
            recipientId: sellerId,
            token: netPrice
          })
        ])
      } else {
        this.socketUserService.emitToUsers(performerId, 'purchase_media_item_success', {
          transaction,
          token: totalPrice,
          netPrice
        });
      }

    } catch (err) {
      // eslint-disable-next-line no-console
      console.log(err);
    }
  }

  async getUser(role: string, id: ObjectId) {
    if (!role || !id) return null;

    let user = null;
    if (role === ROLE.USER) {
      user = await this.userService.findById(id);
    } else if (role === ROLE.PERFORMER) {
      user = await this.performerService.findById(id);
    }
    // else if (role === Role.Studio) {
    //   user = await this.studioService.findById(id);
    // }

    return user;
  }
}
