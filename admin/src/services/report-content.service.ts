import { APIRequest } from './api-request';

export class ReportContentService extends APIRequest {
  search(data) {
    return this.get(this.buildUrl('/report-content', data));
  }

  rejectReport(id: string) {
    return this.put(`/report-content/${id}/reject`);
  }

  deleteContent(id: string) {
    return this.del(`/report-content/${id}`);
  }

  findById(id: string, headers?: any) {
    return this.get(`/report-content/${id}`, headers);
  }

  getFile(id: string) {
    return this.get(`/files/${id}`);
  }
}

export const reportContentService = new ReportContentService();
