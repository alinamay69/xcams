import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { ReportContentSchema } from '../schemas/report-content.schema';

export const REPORT_CONTENT_PROVIDER = 'REPORT_CONTENT_PROVIDER';

export const reportProviders = [
  {
    provide: REPORT_CONTENT_PROVIDER,
    useFactory: (connection: Connection) => connection.model('ReportContent', ReportContentSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
