import { APIRequest } from './api-request';

export class SubAdminService extends APIRequest {
  create(payload: any) {
    return this.post('/sub-admin', payload);
  }

  update(userId: string, payload: any) {
    return this.put(`/sub-admin/${userId}`, payload);
  }

  findById(userId: string) {
    return this.get(`/sub-admin/${userId}/view`);
  }

  grantPrivileges(userId: string, payload: any) {
    return this.post(`/sub-admin/privilege/${userId}`, payload);
  }

  removePrivileges(id: string) {
    return this.del(`/sub-admin/privilege/${id}`);
  }

  search(query?: { [key: string]: any }) {
    return this.get(
      this.buildUrl('/sub-admin/privilege/search', query)
    );
  }

  getMyPrivilege() {
    return this.get(
      this.buildUrl('/sub-admin/privilege/my-list')
    );
  }
}

export const subAdminService = new SubAdminService();
