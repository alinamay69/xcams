import { APIRequest } from './api-request';
export class CategoryService extends APIRequest {
  create(payload: any) {
    return this.post('/admin/streams/categories/', payload);
  }

  update(id: string, payload: any) {
    return this.put(`/admin/streams/categories/${id}`, payload);
  }

  delete(id: string) {
    return this.del(`/admin/streams/categories/${id}`);
  }

  search(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/admin/streams/categories/search', query));
  }

  findById(id: string) {
    return this.get(`/admin/streams/categories/${id}/view`);
  }
}

export const categoryService = new CategoryService();
