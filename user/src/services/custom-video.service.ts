import { isUrl } from '@lib/string';
import cookie from 'js-cookie';
import { omit } from 'lodash';
import { IResponse } from 'src/interfaces';
import { TOKEN } from 'src/services/api-request';

import { APIRequest } from './api-request';

export class CustomVideoService extends APIRequest {
  search(params?: { [key: string]: any }) {
    return this.get(this.buildUrl('/custom-video/search', params));
  }

  create(payload: any) {
    return this.post('/custom-video', payload);
  }

  findById(id: string) {
    return this.get(`/custom-video/${encodeURIComponent(id)}/view`);
  }

  update(payload: any, id: string) {
    return this.put(`/custom-video/${encodeURIComponent(id)}`, payload);
  }

  delete(id: string) {
    return this.del(`/custom-video/${encodeURIComponent(id)}`);
  }

  userSearch(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/user-custom-video/search', query));
  }

  userRequestCustomVideo(payload: any) {
    return this.post('/user-custom-video', payload);
  }

  getRequestFromUser(params?: { [key: string]: any }) {
    return this.get(this.buildUrl('/user-custom-video/get-list', params));
  }

  getRequesting(params?: { [key: string]: any }) {
    return this.get(this.buildUrl('/user-custom-video/user/get-list', params));
  }

  rejectRequest(payload: any, id: string) {
    return this.put(`/user-custom-video/${encodeURIComponent(id)}/reject`, payload);
  }

  approveRequest(payload: any, id: string) {
    return this.put(`/user-custom-video/${encodeURIComponent(id)}/approve`, payload);
  }

  uploadVideo(
    url: string,
    data: any,
    options: { onProgress: Function } = {
      onProgress() {}
    }
  ): Promise<IResponse<any>> {
    const baseApiEndpoint = this.getBaseApiEndpoint();
    return new Promise((resolve, reject) => {
      const req = new XMLHttpRequest();
      req.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          options.onProgress({
            percentage: (event.loaded / event.total) * 100
          });
        }
      });

      req.addEventListener('load', () => {
        const success = req.status >= 200 && req.status < 300;
        const { response } = req;
        if (!success) {
          return reject(response);
        }
        return resolve(response);
      });

      req.upload.addEventListener('error', () => {
        reject(req.response);
      });

      const formData = new FormData();
      // formData.append('file', file, file.name);
      if (data.video) {
        const video = data.video.originFileObj;
        formData.append('video', video, video.name);
      }

      Object.keys(omit(data, ['video'])).forEach(
        (v) => {
          formData.append(v, data[v]);
        }
      );

      req.responseType = 'json';
      req.open('POST', isUrl(url) ? url : `${baseApiEndpoint}${url}`);

      const token: any = cookie.get(TOKEN);
      if (token) {
        req.setRequestHeader('Authorization', token);
      }
      req.send(formData);
    });
  }
}

export const customVideoService = new CustomVideoService();
