import { APIRequest } from './api-request';

export class ReelsService extends APIRequest {
  search(query?: { [key: string]: any }) {
    return this.get(
      this.buildUrl('/performer/performer-assets/reels/search', query)
    );
  }

  userSearch(query?: { [key: string]: any }) {
    return this.get(
      this.buildUrl('/user/performer-assets/reels', query)
    );
  }

  delete(id: string) {
    return this.del(`/performer/performer-assets/reels/${encodeURIComponent(id)}`);
  }

  findById(id: string, headers?: { [key: string]: string }) {
    return this.get(`/performer/performer-assets/reels/${encodeURIComponent(id)}/view`, headers);
  }

  findOne(id: string, headers?: { [key: string]: string }) {
    return this.get(`/user/performer-assets/reels/${encodeURIComponent(id)}`, headers);
  }

  increaseView(id: string) {
    return this.post(`/user/performer-assets/reels/${encodeURIComponent(id)}/view`);
  }

  update(
    id: string,
    files: [{ fieldname: string; file: File }],
    payload: any,
    onProgress?: Function
  ) {
    return this.upload(`/performer/performer-assets/reels/edit/${encodeURIComponent(id)}`, files, {
      method: 'PUT',
      onProgress,
      customData: payload
    });
  }

  uploadVideo(
    files: [{ fieldname: string; file: File }],
    payload: any,
    onProgress?: Function
  ) {
    return this.upload('/performer/performer-assets/reels/upload', files, {
      onProgress,
      customData: payload
    });
  }
}

export const reelsService = new ReelsService();
