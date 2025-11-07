import { APIRequest } from './api-request';

class ReportContentService extends APIRequest {
  getReportCategoryList(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/report-category'), query);
  }

  create(payload: any) {
    return this.post('/report-content', payload);
  }

  reportModel(file: File) {
    return this.upload(
      '/report-content/streaming',
      [
        {
          fieldname: 'report',
          file
        }
      ]
    );
  }
}

export const reportContentService = new ReportContentService();
