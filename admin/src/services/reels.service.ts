import { APIRequest } from './api-request';

export class ReelsService extends APIRequest {
  search(query?: { [key: string]: any }) {
    return this.get(
      this.buildUrl('/admin/performer-assets/reels/search', query)
    );
  }

  findById(id: string) {
    return this.get(`/admin/performer-assets/reels/${id}/view`);
  }

  update(
    id: string,
    files: [{ fieldname: string; file: File }],
    payload: any,
    onProgress?: Function
  ) {
    return this.upload(`/admin/performer-assets/reels/edit/${id}`, files, {
      onProgress,
      customData: payload
    });
  }

  uploadVideo(
    files: [{ fieldname: string; file: File }],
    payload: any,
    onProgress?: Function
  ) {
    return this.upload('/admin/performer-assets/reels/upload', files, {
      onProgress,
      customData: payload
    });
  }

  delete(id: string) {
    return this.del(`/admin/performer-assets/reels/${id}`);
  }

  deleteFile(id: string, type: string) {
    return this.del(`/admin/performer-assets/reels/remove-file/${id}`, { type });
  }
}

export const reelsService = new ReelsService();
