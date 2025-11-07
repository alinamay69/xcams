import {
  Injectable, Inject, forwardRef, HttpException, ForbiddenException, BadRequestException
} from '@nestjs/common';
import { Model } from 'mongoose';
import { PageableData, EntityNotFoundException } from 'src/kernel';
import { uniq } from 'lodash';
import { PerformerDto } from 'src/modules/performer/dtos';
import { GalleryService, VideoService } from 'src/modules/performer-assets/services';
import { VideoDto } from 'src/modules/performer-assets/dtos';
import { FileService } from 'src/modules/file/services';
import { ReportContentModel } from '../models';
import { REPORT_CONTENT_PROVIDER } from '../providers';
import {
  ReportContentSearchRequestPayload, ReportContentCreatePayload
} from '../payloads/report-content.payload';
import { UserDto } from '../../user/dtos';
import { ReportContentDto } from '../dtos';
import { UserService } from '../../user/services';
import { PerformerService } from '../../performer/services';
import { REPORT_STATUSES, REPORT_TARGET } from '../constants';

@Injectable()
export class ReportContentService {
  constructor(
    @Inject(forwardRef(() => VideoService))
    private readonly videoService: VideoService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(REPORT_CONTENT_PROVIDER)
    private readonly reportContentModel: Model<ReportContentModel>,
    @Inject(forwardRef(() => GalleryService))
    private readonly galleryService: GalleryService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService
  ) { }

  public async create(
    payload: ReportContentCreatePayload
  ): Promise<ReportContentDto> {
    const performer = await this.performerService.findById(payload.performerId)
    if (!performer) {
      throw new EntityNotFoundException();
    }

    if (payload.target === 'stream' && performer.streamingStatus === 'offline') {
      throw new BadRequestException('Performer is not live')
    }

    const data = { ...payload } as any;
    data.createdAt = new Date();
    data.updatedAt = new Date();

    const newreport = await this.reportContentModel.create(data);
    return newreport;
  }

  public async adminSearch(
    req: ReportContentSearchRequestPayload
  ): Promise<PageableData<ReportContentDto>> {
    const query = {} as any;
    
    if (req.sourceId) {
      query.sourceId = req.sourceId;
    }

    if (req.source) {
      query.source = req.source;
    }

    if (req.performerId) {
      query.performerId = req.performerId;
    }

    if (req.targetId) {
      query.targetId = req.targetId;
    }

    if (req.target) {
      query.target = req.target;
    }

    query.status = { $ne: 'deleted' }

    let sort = {
      createdAt: -1
    } as any;
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }

    const [data, total] = await Promise.all([
      this.reportContentModel
        .find(query)
        .sort(sort)
        .lean()
        .limit(req.limit ? Number(req.limit) : 10)
        .skip(Number(req.offset)),
      this.reportContentModel.countDocuments(query)
    ]);

    const reports = data.map((d) => new ReportContentDto(d));
    const UIds = uniq(data.map((d) => d.sourceId));
    const performerIds = uniq(data.map((d) => d.performerId));
    const targetIds = uniq(data.map((d) => d.targetId));
    const [users, performers, videos] = await Promise.all([
      UIds.length ? this.userService.findByIds(UIds) : [],
      performerIds.length ? this.performerService.findByIds(performerIds) : [],
      targetIds.length ? this.videoService.findByIds(targetIds) : []
    ]);

    reports.forEach((report: ReportContentDto) => {
      const user = users.find(
        (u) => u._id?.toString() === report.sourceId?.toString()
      );
      const performer = performers.find(
        (p) => p._id?.toString() === report.performerId?.toString()
      );
      const video = videos.find(
        (v) => v._id?.toString() === report.targetId?.toString()
      );

      // eslint-disable-next-line no-param-reassign
      report.sourceInfo = user ? new UserDto(user).toResponse() : null;
      // eslint-disable-next-line no-param-reassign
      report.performerInfo = performer ? new PerformerDto(performer).toResponse() : null;
      // eslint-disable-next-line no-param-reassign
      report.targetInfo = video ? new VideoDto(video) : null;
    });

    return {
      data: reports,
      total
    };
  }

  public async rejectReport(id: string) {
    const report = await this.reportContentModel.findById(id);

    if (!report) throw new EntityNotFoundException();

    if (report.status !== REPORT_STATUSES.REPORTED) {
      throw new ForbiddenException();
    }

    report.status = REPORT_STATUSES.REJECTED;
    await report.save();
    return { success: true };
  }

  public async remove(reportId: string) {
    const report = await this.reportContentModel.findById(reportId);

    if (!report) {
      throw new EntityNotFoundException();
    }

    if (report.status === REPORT_STATUSES.DELETED) {
      throw new HttpException('Report object was deleted!', 422);
    }

    if (report.target === REPORT_TARGET.VIDEO) {
      await this.videoService.delete(report.targetId);
    } else if (report.target === REPORT_TARGET.GALLERY) {
      await this.galleryService.delete(report.targetId);
    } else {

      await this.reportContentModel.updateMany({
        _id: report._id
      }, {
        $set: {
          status: REPORT_STATUSES.DELETED,
          updatedAt: new Date()
        }
      })
    }

    return { deleted: true };
  }

  public async performerSearch(req: ReportContentSearchRequestPayload, user: UserDto): Promise<PageableData<ReportContentDto>> {
    const query = {
      performerId: user._id
    } as any;
    if (req.sourceId) {
      query.sourceId = req.sourceId;
    }
    if (req.source) {
      query.source = req.source;
    }
    if (req.targetId) {
      query.targetId = req.targetId;
    }
    if (req.target) {
      query.target = req.target;
    }
    let sort = {
      createdAt: -1
    } as any;
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.reportContentModel
        .find(query)
        .sort(sort)
        .lean()
        .limit(req.limit ? Number(req.limit) : 10)
        .skip(Number(req.offset)),
      this.reportContentModel.countDocuments(query)
    ]);
    const reports = data.map((d) => new ReportContentDto(d));
    const UIds = uniq(data.map((d) => d.sourceId));
    const performerIds = uniq(data.map((d) => d.performerId));
    const targetIds = uniq(data.map((d) => d.targetId));
    const [users, performers, videos] = await Promise.all([
      UIds.length ? this.userService.findByIds(UIds) : [],
      performerIds.length ? this.performerService.findByIds(performerIds) : [],
      targetIds.length ? this.videoService.findByIds(targetIds) : []
    ]);
    reports.forEach((report: ReportContentDto) => {
      const userInfo = users.find(
        (u) => u._id?.toString() === report.sourceId?.toString()
      );
      const performer = performers.find(
        (p) => p._id?.toString() === report.performerId?.toString()
      );
      const video = videos.find(
        (v) => v._id?.toString() === report.targetId?.toString()
      );
      // eslint-disable-next-line no-param-reassign
      report.sourceInfo = userInfo ? new UserDto(userInfo).toResponse() : null;
      // eslint-disable-next-line no-param-reassign
      report.performerInfo = performer ? new PerformerDto(performer).toResponse() : null;
      // eslint-disable-next-line no-param-reassign
      report.targetInfo = video ? new VideoDto(video) : null;
    });
    return {
      data: reports,
      total
    };
  }

  public async findById(id: string) {
    const report = await this.reportContentModel.findById(id);
    if (!report) throw new EntityNotFoundException();
    const file = report.fileId && await this.fileService.findById(report.fileId);
    const dto = new ReportContentDto(report);
    const userInfo = await this.userService.findById(report.sourceId);
    const modelInfo = await this.performerService.findById(report.performerId);
    dto.file = file.getUrl();
    dto.user = userInfo ? userInfo.username : ''
    dto.performer = modelInfo ? modelInfo.username : ''
    return dto;
  }
}
