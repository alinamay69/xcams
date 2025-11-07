/* eslint-disable no-shadow */
export const PUBLIC_CHAT = 'public';
export const PRIVATE_CHAT = 'private';
export const GROUP_CHAT = 'group';
export const MODEL_STREAM_CHANNEL = 'MODEL_STREAM_CHANNEL';

export const OFFLINE = 'offline';
export const USER_LIVE_STREAM_CHANNEL = 'USER_LIVE_STREAM_CHANNEL';
export const PERFORMER_LIVE_STREAM_CHANNEL = 'PERFORMER_LIVE_STREAM_CHANNEL';

export const STREAM_INFORMATION_CHANGED = 'private-stream/streamInformationChanged';
export const STREAM_LEFT = 'private-stream/streamLeft';

export enum LIVE_STREAM_EVENT_NAME {
  CONNECTED = 'connected',
  DISCONNECTED = 'disconnected',
  PUBLIC_STREAM_STARTED = 'public_stream_started',
  ENDED = 'ended'
}

export enum ChatRoomType {
  PUBLIC_CHAT = 'public',
  PRIVATE_CHAT = 'private',
  GROUP_CHAT = 'group',
  OFFLINE = 'offline'
}

export enum BroadcastType {
  LiveStream = 'liveStream',
  IpCamera = 'ipCamera',
  StreamSource = 'streamSource',
  Vod = 'Vod'
}

export const STREAM_GOAL_CHANNEL = 'STREAM_GOAL_CHANNEL';
export const STREAM_CONTRIBUTE_CHANNEL = 'STREAM_CONTRIBUTE_CHANNEL';

export enum EventName {
  CONNECTED = 'connected',
  DISCONNECTED = 'disconnected',
  PUBLIC_STREAM_STARTED = 'public_stream_started',
  ENDED = 'ended'
}

export enum Status {
  FINISHED = 'finished',
  BROADCASTING = 'broadcasting',
  CREATED = 'created'
}

export enum Type {
  LIVESTREAM = 'liveStream',
  IPCAMERA = 'ipCamera',
  STREAMSOURCE = 'streamSource',
  VOD = 'Vod'
}

export enum Role {
  MODEL = 'model',
  MEMBER = 'member',
  GUEST = 'guest'
}

export interface TokenResponse {
  tokenId: string;
  streamId: string;
  expireDate: number;
  type: string;
  roomId: string;
}
export const defaultStreamValue = {
  publish: true,
  publicStream: true,
  plannedStartDate: 0,
  plannedEndDate: 0,
  duration: 0,
  mp4Enabled: 0,
  webMEnabled: 0,
  expireDurationMS: 0,
  speed: 0,
  pendingPacketSize: 0,
  hlsViewerCount: 0,
  webRTCViewerCount: 0,
  rtmpViewerCount: 0,
  startTime: 0,
  receivedBytes: 0,
  // bitrate: 0,
  absoluteStartTimeMs: 0,
  webRTCViewerLimit: -1,
  hlsViewerLimit: -1
};
