import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { ReportCategorySchema } from '../schemas';

export const REPORT_CATEGORY_PROVIDER = 'REPORT_CATEGORY_PROVIDER';

export const reportCategoryProviders = [
  {
    provide: REPORT_CATEGORY_PROVIDER,
    useFactory: (connection: Connection) => connection.model('ReportCategories', ReportCategorySchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
