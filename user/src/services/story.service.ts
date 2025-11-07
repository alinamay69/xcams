import { APIRequest } from './api-request';

class StoryService extends APIRequest {
  createStory(file: File, data, onProgress) {
    return this.upload(
      '/stories',
      [
        {
          fieldname: 'file',
          file
        }
      ],
      {
        onProgress,
        customData: data
      }
    );
  }

  getStory(params?: { [key: string]: any }) {
    return this.get(
      this.buildUrl('/stories/listing', params)
    );
  }

  delete(id: string) {
    return this.del(`/stories/${id}`);
  }

  getStoryById(id: string) {
    return this.get(
      this.buildUrl(`/stories/${id}/view`)
    );
  }

  search(data?: any) {
    return this.get(
      this.buildUrl('/stories/search', data)
    );
  }

  getPerformerStory(query?: { [key: string]: any }) {
    return this.get(
      this.buildUrl('/stories/get-performer-story', query)
    );
  }

  increaseView(id: string) {
    return this.post(`/stories/${encodeURIComponent(id)}/inc-view`);
  }
}
export const storyService = new StoryService();
