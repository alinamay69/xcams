import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { Model } from 'mongoose';
import { AgendaService, EntityNotFoundException, PageableData, QueueEvent, QueueEventService } from 'src/kernel';
import { PerformerService } from 'src/modules/performer/services';
import { UserDto } from 'src/modules/user/dtos';
import { ObjectId } from 'mongodb';
import { merge } from 'lodash';
import { FileService } from 'src/modules/file/services';
import { REACTION, REACTION_TYPE } from 'src/modules/reaction/constants';
import {
  PaymentTokenService
} from 'src/modules/purchased-item/services';
import {
  PurchaseItemType,
  PURCHASE_ITEM_STATUS
} from 'src/modules/purchased-item/constants';
import { EVENT } from 'src/kernel/constants';
import { ReactionService } from 'src/modules/reaction/services/reaction.service';
import { POST_GALLERY_TELEGRAM_CHANNEL } from 'src/modules/telegram/constants';
import { GalleryUpdatePayload } from '../payloads/gallery-update.payload';
import { GalleryDto } from '../dtos';
import { GalleryCreatePayload, GallerySearchRequest } from '../payloads';
import { GalleryModel, PhotoModel } from '../models';
import {
  PERFORMER_GALLERY_MODEL_PROVIDER,
  PERFORMER_PHOTO_MODEL_PROVIDER
} from '../providers';
import {  PERFORMER_GALLERY_CHANNEL } from '../constants';

export const GALLERY_CHANNEL = 'GALLERY_CHANNEL';
export const PERFORMER_COUNT_GALLERY_CHANNEL = 'PERFORMER_COUNT_GALLERY_CHANNEL';
const SCHEDULE_AUCTION_GALLERY_AGENDA = 'SCHEDULE_AUCTION_GALLERY_AGENDA';
export const PERFORMER_AUCTION_GALLERY_ENDED_CHANNEL = 'PERFORMER_AUCTION_GALLERY_ENDED_CHANNEL';

@Injectable()
export class GalleryService {
  constructor(
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => PaymentTokenService))
    private readonly paymentTokenService: PaymentTokenService,
    @Inject(PERFORMER_GALLERY_MODEL_PROVIDER)
    private readonly galleryModel: Model<GalleryModel>,
    @Inject(PERFORMER_PHOTO_MODEL_PROVIDER)
    private readonly photoModel: Model<PhotoModel>,
    @Inject(forwardRef(() => ReactionService))
    private readonly reactionService: ReactionService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    private readonly queueEventService: QueueEventService,
    private readonly agenda: AgendaService
  )
  {
    this.defineAuctionGalleryJobs();
  }

  private async defineAuctionGalleryJobs() {
    const collection = (this.agenda as any)._collection;
    await collection.deleteMany({
      name: {
        $in: [
          SCHEDULE_AUCTION_GALLERY_AGENDA
        ]
      }
    });
    this.agenda.define(SCHEDULE_AUCTION_GALLERY_AGENDA, {}, this.scheduleAuctionGallery.bind(this));
    this.agenda.schedule('10 seconds from now', SCHEDULE_AUCTION_GALLERY_AGENDA, {});
  }

  private async scheduleAuctionGallery(job: any, done: any): Promise<void> {
    try {
      const galleries = await this.galleryModel.find({
        isAuction: true,
        auctionEnd: { $lte: new Date() },
        auctionStatus: 'created'
      }).lean();
      if (!galleries) return;
      await galleries.reduce(async (lp, gallery) => {
        await lp;
        await this.galleryModel.updateOne(
          {
            _id: gallery._id
          },
          {
            auctionStatus: 'ended',
            updatedAt: new Date()
          }
        );
          await this.queueEventService.publish(
          new QueueEvent({
            channel: PERFORMER_AUCTION_GALLERY_ENDED_CHANNEL,
            eventName: EVENT.UPDATED,
            data: {
              gallery
            }
          })
        );
      }, Promise.resolve());
    } catch (e) {
      // eslint-disable-next-line no-console
      console.log('Schedule gallery error', e);
    } finally {
      job.remove();
      this.agenda.schedule('1 minutes from now', SCHEDULE_AUCTION_GALLERY_AGENDA, {});
      typeof done === 'function' && done();
    }
  }

  public async findWithSortAndLimit(query: any, sort: any, limit: number) {
    return this.galleryModel.find(query).sort(sort).limit(limit);
  }

  public async create(
    payload: GalleryCreatePayload,
    creator?: UserDto
  ): Promise<GalleryDto> {
    if (payload.performerId) {
      const performer = await this.performerService.findById(
        payload.performerId
      );
      if (!performer) {
        throw new EntityNotFoundException('Performer not found!');
      }
    }

    // eslint-disable-next-line new-cap
    const model = new this.galleryModel(payload);
    if (creator) {
      if (!model.performerId) {
        model.performerId = creator._id;
      }
      model.createdBy = creator._id;
      model.updatedBy = creator._id;
    }

    if (model.isAuction) {
      model.auctionStatus = 'created';
    }

    await Promise.all([
      model.save(),
      model.isAuction ? this.queueEventService.publish(
        new QueueEvent({
          channel: PERFORMER_COUNT_GALLERY_CHANNEL,
          eventName: EVENT.CREATED,
          data: model
        })
      ):null
    ])
    return GalleryDto.fromModel(model);
  }

  public async update(
    id: string | ObjectId,
    payload: GalleryUpdatePayload,
    creator?: UserDto
  ): Promise<GalleryDto> {
    const gallery = await this.galleryModel.findById(id);
    if (!gallery) {
      throw new EntityNotFoundException('Gallery not found!');
    }

    merge(gallery, payload);
    gallery.updatedAt = new Date();
    if (creator) {
      gallery.updatedBy = creator._id;
    }
    if (gallery.isAuction) {
      gallery.auctionStatus = 'created';
    }
    await Promise.all([
      gallery.save(),
      gallery.isAuction && gallery.status ==='active' ?  this.queueEventService.publish(
        new QueueEvent({
          channel: PERFORMER_COUNT_GALLERY_CHANNEL,
          eventName: EVENT.UPDATED,
          data: {
            ...gallery,
            payload
          }
        })
      ):null
    ])
   
    return GalleryDto.fromModel(gallery);
  }

  public async findByIds(ids: string[] | ObjectId[]): Promise<GalleryDto[]> {
    const galleries = await this.galleryModel
      .find({
        _id: {
          $in: ids
        }
      })
      .lean()
      .exec();

    return galleries.map(g => new GalleryDto(g));
  }

  public async findById(id: string | ObjectId): Promise<GalleryDto> {
    const gallery = await this.galleryModel.findOne({ _id: id });
    if (!gallery) {
      throw new EntityNotFoundException();
    }
    return new GalleryDto(gallery);
  }

  public async details(id: string | ObjectId, user: UserDto) {
    const gallery = await this.galleryModel.findOne({ _id: id });
    if (!gallery) {
      throw new EntityNotFoundException();
    }

    const dto = new GalleryDto(gallery);
    if (gallery.performerId) {
      const performer = await this.performerService.findById(
        gallery.performerId
      );
      if (performer) {
        dto.performer = {
          username: performer.username
        };
      }
    }
    const [reactions] = await Promise.all([
      user ? this.reactionService.findByQuery({ objectType: REACTION_TYPE.GALLERY, objectId: gallery._id, createdBy: user._id }) : []
    ]);

    
    dto.isLiked = !!reactions.filter((r) => r.action === REACTION.LIKE).length;

    
    dto.isBought = user
      ? await this.paymentTokenService.checkBought(
          gallery._id,
          PurchaseItemType.PHOTO,
          user
        )
      : false;
      
    return dto;
  }
  

  public async adminSearch(
    req: GallerySearchRequest,
    jwToken: string
  ): Promise<PageableData<GalleryDto>> {
    const query = {} as any;
    if (req.q) query.name = { $regex: req.q };
    if (req.performerId) query.performerId = req.performerId;
    if (req.status) query.status = req.status;
    let sort = {};
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    if(req.isAuction) query.isAuction = true;

    const [data, total] = await Promise.all([
      this.galleryModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(Number(req.limit))
        .skip(Number(req.offset)),
      this.galleryModel.countDocuments(query)
    ]);

    const performerIds = data.map(d => d.performerId);
    const coverPhotoIds = data.map(d => d.coverPhotoId);

    const [performers, coverPhotos] = await Promise.all([
      performerIds.length ? this.performerService.findByIds(performerIds) : [],
      coverPhotoIds.length
        ? this.photoModel
            .find({ _id: { $in: coverPhotoIds } })
            .lean()
            .exec()
        : []
    ]);
    const fileIds = coverPhotos.map(c => c.fileId);
    const files = await this.fileService.findByIds(fileIds);

    const galleries = data.map(g => {
      // TODO - should get picture (thumbnail if have?)
      const performer =
        g.performerId &&
        performers.find(p => p._id?.toString() === g.performerId?.toString());

      const coverPhoto =
        g.coverPhotoId &&
        coverPhotos.find(c => c._id?.toString() === g.coverPhotoId?.toString());
      const file =
        coverPhoto &&
        files.find(f => f._id?.toString() === coverPhoto.fileId?.toString());
      return {
        ...g,
        performer: performer && { username: performer.username },
        coverPhoto: file && {
          url: jwToken ? `${file.getUrl()}?galleryId=${g._id}&token=${jwToken}` : `${file.getUrl()}?galleryId=${g._id}`,
          thumbnails: file.getThumbnails()
        }
      };
    });

    return {
      data: galleries.map(g => new GalleryDto(g)),
      total
    };
  }

  public async performerSearch(
    req: GallerySearchRequest,
    user: UserDto,
    jwToken: string
  ): Promise<PageableData<GalleryDto>> {
    const query = {} as any;
    if (req.q) query.name = { $regex: req.q };
    query.performerId = user._id;
    if (req.status) query.status = req.status;
    let sort = {};
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    if(req.isAuction) query.isAuction = true;

    const [data, total] = await Promise.all([
      this.galleryModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(Number(req.limit))
        .skip(Number(req.offset)),
      this.galleryModel.countDocuments(query)
    ]);

    const performerIds = data.map(d => d.performerId);
    const coverPhotoIds = data.map(d => d.coverPhotoId);

    const [performers, coverPhotos] = await Promise.all([
      performerIds.length ? this.performerService.findByIds(performerIds) : [],
      coverPhotoIds.length
        ? this.photoModel
            .find({ _id: { $in: coverPhotoIds } })
            .lean()
            .exec()
        : []
    ]);
    const fileIds = coverPhotos.map(c => c.fileId);
    const files = await this.fileService.findByIds(fileIds);

    const galleries = data.map(g => {
      // TODO - should get picture (thumbnail if have?)
      const performer =
        g.performerId &&
        performers.find(p => p._id?.toString() === g.performerId?.toString());

      const coverPhoto =
        g.coverPhotoId &&
        coverPhotos.find(c => c._id?.toString() === g.coverPhotoId?.toString());
      const file =
        coverPhoto &&
        files.find(f => f._id?.toString() === coverPhoto.fileId?.toString());
      return {
        ...g,
        performer: performer && { username: performer.username },
        coverPhoto: file && {
          url: jwToken ? `${file.getUrl()}?galleryId=${g._id}&token=${jwToken}` : `${file.getUrl()}?galleryId=${g._id}`,
          thumbnails: file.getThumbnails()
        }
      };
    });

    return {
      data: galleries.map(g => new GalleryDto(g)),
      total
    };
  }

  public async userSearch(
    req: GallerySearchRequest,
    user: UserDto,
    jwToken: string
  ): Promise<PageableData<GalleryDto>> {
    const query = {} as any;
    if (req.q) query.name = { $regex: req.q };
    if (req.performerId) query.performerId = req.performerId;
    query.status = 'active';
    query.numOfItems = { $gt: 0 };
    let sort = {};
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    if(req.isAuction) {
      query.isAuction = true;
      query.auctionEnd = { $gt: new Date() };
    }

    const [data, total] = await Promise.all([
      this.galleryModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(Number(req.limit))
        .skip(Number(req.offset)),
      this.galleryModel.countDocuments(query)
    ]);

    const performerIds = data.map(d => d.performerId);
    const coverPhotoIds = data.map(d => d.coverPhotoId);
    const galleryIds = data.map(d => d._id);
    const [performers, coverPhotos, payments] = await Promise.all([
      performerIds.length ? this.performerService.findByIds(performerIds) : [],
      coverPhotoIds.length
        ? this.photoModel
            .find({ _id: { $in: coverPhotoIds } })
            .lean()
            .exec()
        : [],
      user ? this.paymentTokenService.findByQuery({
        sourceId: user._id,
        targetId: { $in: galleryIds },
        status: PURCHASE_ITEM_STATUS.SUCCESS
      }) : []
    ]);
    const fileIds = coverPhotos.map(c => c.fileId);
    const files = await this.fileService.findByIds(fileIds);

    const galleries = data.map(g => {
      // TODO - should get picture (thumbnail if have?)
      const purchased = user && payments.find(p => p.targetId?.toString() === g._id?.toString())
      const performer =
        g.performerId &&
        performers.find(p => p._id?.toString() === g.performerId?.toString());

      const coverPhoto =
        g.coverPhotoId &&
        coverPhotos.find(c => c._id?.toString() === g.coverPhotoId?.toString());
      const file =
        coverPhoto &&
        files.find(f => f._id?.toString() === coverPhoto.fileId?.toString());

      return {
        ...g,
        performer: { username: performer?.username || 'N/A' },
        coverPhoto: file && {
          url: jwToken ? `${file.getUrl()}?galleryId=${g._id}&token=${jwToken}` : `${file.getUrl()}?galleryId=${g._id}`,
          thumbnails: file.getThumbnails()
        },
        isBought: !!purchased
      };
    });

    return {
      data: galleries.map(g => new GalleryDto(g)),
      total
    };
  }

  public async updateCover(
    galleryId: string | ObjectId,
    photoId: string | ObjectId
  ): Promise<boolean> {
    await this.galleryModel.updateOne(
      { _id: galleryId },
      {
        coverPhotoId: new ObjectId(photoId)
      }
    ); 
    await this.queueEventService.publish(
      new QueueEvent({
        channel: POST_GALLERY_TELEGRAM_CHANNEL,
        eventName: EVENT.CREATED,
        data: {
          galleryId,
          photoId    
        }      
      })
    );
    return true;
  }

  public async updateLikeStats(id: string | ObjectId, num = 1) {
    return this.galleryModel.updateOne(
      { _id: id },
      {
        $inc: { 'stats.likes': num }
      }
    );
  }

  public async updateCommentStats(id: string | ObjectId, num = 1) {
    return this.galleryModel.updateOne(
      { _id: id },
      {
        $inc: { 'stats.comments': num }
      }
    );
  }

  public async delete(galleryId: string | ObjectId) {
    const gallery = await this.galleryModel.findById(galleryId);
    if (!gallery) {
      throw new EntityNotFoundException();
    }
    await gallery.remove();
    this.queueEventService.publish(new QueueEvent({
      channel: PERFORMER_GALLERY_CHANNEL,
      eventName: EVENT.DELETED,
      data: { galleryId }
    }))
    await this.queueEventService.publish(
      new QueueEvent({
        channel: PERFORMER_COUNT_GALLERY_CHANNEL,
        eventName: EVENT.DELETED,
        data: gallery
      })
    );
    return true;
  }

  public async auctionDetail(id: string | ObjectId, user: UserDto) {
    const query = {
      _id: id ,
      isAuction:true
    }
    const gallery = await this.galleryModel.findOne(query);
    if (!gallery) {
      throw new EntityNotFoundException();
    }

    const dto = new GalleryDto(gallery);
    if (gallery.performerId) {
      const performer = await this.performerService.findById(
        gallery.performerId
      );
      if (performer) {
        dto.performer = {
          username: performer.username
        };
      }
    }
    
    dto.isBought = user
      ? await this.paymentTokenService.checkBought(
          gallery._id,
          PurchaseItemType.PHOTO,
          user
        )
      : false;

    return dto;
  }

}
