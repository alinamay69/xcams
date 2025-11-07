import { ObjectId } from 'mongodb';
import {
  Injectable, Inject
} from '@nestjs/common';
import { Model } from 'mongoose';
import { PageableData, EntityNotFoundException } from 'src/kernel';
import { ReporCategorytModel } from '../models';
import { REPORT_CATEGORY_PROVIDER } from '../providers';
import {
  ReportCategorySearchRequestPayload, ReportCategoryCreatePayload, ReportCategoryUpdatePayload
} from '../payloads/report-category.payload';
import { ReportCategoryDto } from '../dtos/report-category.dto';

@Injectable()
export class ReportCategoryService {
  constructor(
    @Inject(REPORT_CATEGORY_PROVIDER)
    private readonly reporCategorytModel: Model<ReporCategorytModel>
  ) { }

  public async create(
    payload: ReportCategoryCreatePayload
  ): Promise<ReportCategoryDto> {
    const reportCategory = await this.reporCategorytModel.findOne({
      slug: payload.slug
    });

    if (reportCategory) {
      reportCategory.title = payload.title;
      reportCategory.slug = payload.slug;
      reportCategory.description = payload.description;
      reportCategory.updatedAt = new Date();
      await reportCategory.save();
      return reportCategory;
    }

    const data = { ...payload } as any;
    data.title = payload.title;
    data.slug = payload.slug;
    data.description = payload.description;
    data.createdAt = new Date();
    data.updatedAt = new Date();

    const newReportCategory = await this.reporCategorytModel.create(data);

    return newReportCategory;
  }

  public async search(
    req: ReportCategorySearchRequestPayload
  ): Promise<PageableData<ReportCategoryDto>> {

    const query = {} as any;

    if (req.q) {
      query.$or = [
        {
          slug: { $regex: req.q }
        }
      ];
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
      this.reporCategorytModel
        .find(query)
        .sort(sort)
        .lean()
        .limit(req.limit ? Number(req.limit) : 10)
        .skip(Number(req.offset)),
      this.reporCategorytModel.countDocuments(query)
    ]);

    return {
      data,
      total
    };
  }

  public async searchById(id: string | ObjectId): Promise<ReportCategoryDto> {
    if (!id) { throw new EntityNotFoundException(); }

    const reportCategory = await this.reporCategorytModel.findById(id);

    if (!reportCategory) { throw new EntityNotFoundException(); }

    return reportCategory;
  }

  public async update(
    id: string | ObjectId,
    payload: ReportCategoryUpdatePayload
  ): Promise<ReportCategoryDto> {

    if (!payload) {
      throw new EntityNotFoundException();
    }

    const reportCategory = await this.reporCategorytModel.findById(id);
    if (!reportCategory) {
      throw new EntityNotFoundException();
    }

    reportCategory.title = payload.title;
    reportCategory.slug = payload.slug;
    reportCategory.description = payload.description;
    reportCategory.createdAt;
    reportCategory.updatedAt = new Date();

    await reportCategory.save()

    return reportCategory;
  }

  public async delete(id: string) {
    if (!id) {
      throw new EntityNotFoundException();
    }

    const reportCategory = await this.reporCategorytModel.findById(id);

    if (!reportCategory) {
      throw new EntityNotFoundException();
    }

    await this.reporCategorytModel.deleteOne({ _id: id });

    return { deleted: true };
  }
}
