import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  Get,
  Query,
  Param
} from '@nestjs/common';
import { DataResponse, EntityNotFoundException, PageableData } from 'src/kernel';
import { ModelTranslationService } from 'src/modules/i18n/services';
import { CategorySearchService, CategoryService } from '../services';
import { CategorySearchRequestPayload } from '../payloads';
import { PerformerCategoryDto } from '../dtos';

@Injectable()
@Controller('streams/categories')
export class CategoryController {
  constructor(
    private readonly categorySearchService: CategorySearchService,
    private readonly categoryService: CategoryService,
    private readonly modelTranslationService: ModelTranslationService
  ) {}

  @Get('/')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async getList(
    @Query() req: CategorySearchRequestPayload,
    @Query('locale') locale: string
  ): Promise<DataResponse<PageableData<PerformerCategoryDto>>> {
    // TODO - get public list
    const list = await this.categorySearchService.search(req);

    if (locale) {
      const translations = await this.modelTranslationService.getSettingsTranslation(locale);
      translations.forEach((translation: any) => {
        const obj = translation.toObject();
        list[obj.key] = obj.value;
      });
        // overwrite menu
      const categories = await this.categoryService.find({});
      if (categories.length) {
        const categoryIds = categories.map((c) => c._id);
        const categoryTrans = await this.modelTranslationService.getListByIds({
          locale,
          sourceIds: categoryIds
        });

        (list.data || []).forEach((l) => {
          const found = categoryTrans.find((m) => m.sourceId?.toString() === l._id?.toString());
          if (found) {
            const obj = found.toObject() as any;
            // eslint-disable-next-line no-param-reassign
            l.name = obj.name || obj.value || obj.name;
          }
        });
      }
    }

    return DataResponse.ok(list);
  }

  @Get('/:id/view')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async details(
    @Param('id') id: string
  ): Promise<DataResponse<PerformerCategoryDto>> {
    const category = await this.categoryService.findByIdOrSlug(id);
    if (!category) {
      throw new EntityNotFoundException();
    }

    return DataResponse.ok(new PerformerCategoryDto(category));
  }
}
