import { APIRequest, IResponse } from './api-request';

export class TelegramService extends APIRequest {
  // Channel

  createChannel(payload: any): Promise<IResponse<any>> {
    return this.post('/telegram/channel', payload);
  }

  updateChannel(payload: any, id: string): Promise<IResponse<any>> {
    return this.put(`/telegram/channel/${id}`, payload);
  }

  getAllChannel(): Promise<IResponse<any>> {
    return this.get('/telegram/channel');
  }

  findChannelById(id: string): Promise<IResponse<any>> {
    return this.get(`/telegram/channel/${id}`);
  }

  deleteChannel(id: string): Promise<IResponse<any>> {
    return this.del(`/telegram/channel/${id}`);
  }

  getUpdate(): Promise<IResponse<any>> {
    return this.get('/telegram/channel/result/updates');
  }

  sendTestMessage(id: string): Promise<IResponse<any>> {
    return this.post(`/telegram/channel/${id}/test`);
  }
}

export const telegramService = new TelegramService();
