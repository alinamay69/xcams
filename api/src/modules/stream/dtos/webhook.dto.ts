type AntMediaDataCallbackAction = 'liveStreamStarted' | 'liveStreamEnded' | 'vodReady';

export interface AntMediaDataCallback {
  id: string;
  action: AntMediaDataCallbackAction;
  streamName: string;
  category: string;
}
