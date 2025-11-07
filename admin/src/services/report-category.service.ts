import { APIRequest } from './api-request';

export class ReportCategoryService extends APIRequest {
  create(payload: any) {
    return this.post('/report-category', payload);
  }

  search(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/report-category', query));
  }

  findById(id: string) {
    return this.get(`/report-category/${id}`);
  }

  update(id: string, payload: any) {
    return this.put(`/report-category/${id}`, payload);
  }

  delete(id: string) {
    return this.del(`/report-category/${id}`);
  }
}

export const reportCategoryService = new ReportCategoryService();
