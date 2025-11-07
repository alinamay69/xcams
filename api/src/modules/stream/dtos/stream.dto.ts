import { pick } from 'lodash';
import { ObjectId } from 'mongodb';

export interface AntMediaBroadcast {
  streamId: string | ObjectId;
  status: string;
  playListStatus?: string;
  type: string;
  name: string;
  description: string;
  publish?: boolean;
  date?: number;
  plannedStartDate?: number;
  plannedEndDate?: number;
  duration?: number;
  endPointList?: [
    {
      status: string;
      type: string;
      broadcastId: string;
      streamId: string;
      rtmpUrl: string;
      name: string;
      endpointServiceId: string;
      serverStreamId: string;
    }
  ];
  playListItemList?: [
    {
      streamUrl: string;
      type: string;
    }
  ];
  publicStream?: true;
  is360?: boolean;
  listenerHookURL?: string | URL;
  category?: string;
  ipAddr?: string;
  username?: string;
  password?: string;
  quality?: string;
  speed?: number;
  streamUrl?: string;
  originAdress?: string;
  mp4Enabled?: number;
  webMEnabled?: number;
  expireDurationMS?: number;
  rtmpURL?: string;
  zombi?: true;
  pendingPacketSize?: number;
  hlsViewerCount?: number;
  webRTCViewerCount?: number;
  rtmpViewerCount?: number;
  startTime?: number;
  receivedBytes?: number;
  bitrate?: number;
  userAgent?: string;
  latitude?: string;
  longitude?: string;
  altitude?: string;
  mainTrackStreamId?: string;
  subTrackStreamIds?: [string];
  absoluteStartTimeMs?: number;
  webRTCViewerLimit?: number;
  hlsViewerLimit?: number;
  currentPlayIndex?: number;
}

export class Broadcast implements AntMediaBroadcast {
  streamId: string;

  status: string;

  playListStatus?: string;

  type: string;

  name: string;

  description: string;

  publish?: boolean;

  date?: number;

  plannedStartDate?: number;

  plannedEndDate?: number;

  duration?: number;

  endPointList?: [
    {
      status: string;
      type: string;
      broadcastId: string;
      streamId: string;
      rtmpUrl: string;
      name: string;
      endpointServiceId: string;
      serverStreamId: string;
    }
  ];

  playListItemList?: [
    {
      streamUrl: string;
      type: string;
    }
  ];

  publicStream?: true;

  is360?: boolean;

  listenerHookURL?: string | URL;

  category: string;

  ipAddr?: string;

  username?: string;

  password?: string;

  quality?: string;

  speed?: number;

  streamUrl?: string;

  originAdress?: string;

  mp4Enabled?: number;

  webMEnabled?: number;

  expireDurationMS?: number;

  rtmpURL?: string;

  zombi?: true;

  pendingPacketSize?: number;

  hlsViewerCount?: number;

  webRTCViewerCount?: number;

  rtmpViewerCount?: number;

  startTime?: number;

  receivedBytes?: number;

  bitrate?: number;

  userAgent?: string;

  latitude?: string;

  longitude?: string;

  altitude?: string;

  mainTrackStreamId?: string;

  subTrackStreamIds?: [string];

  absoluteStartTimeMs?: number;

  webRTCViewerLimit?: number;

  hlsViewerLimit?: number;

  currentPlayIndex?: number;

  constructor(options: AntMediaBroadcast) {
    const initialBroadcastValue = {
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
      hlsViewerLimit: -1,
      listenerHookURL: new URL(
        '/streaming/antmedia/callback',
        process.env.BASE_URL
      ).href
    };

    Object.assign(this, {
      ...initialBroadcastValue,
      ...options
    });
  }
}

export interface IStream {
  _id?: ObjectId;
  performerId?: string | ObjectId;
  type?: string;
  userIds?: ObjectId[];
  sessionId?: string;
  isStreaming?: boolean;
  totalViewer?: number;
  streamingTime?: number;
  startStreamTime?: Date;
  lastStreamingTime?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export class StreamDto {
  _id: ObjectId;

  performerId: string | ObjectId;

  userIds: ObjectId[];

  streamIds: string[];

  type: string;

  sessionId: string;

  isStreaming: boolean;

  totalViewer: number;

  streamingTime: number;

  startStreamTime: Date;

  lastStreamingTime: Date;

  createdAt: Date;

  updatedAt: Date;

  constructor(data: Partial<IStream>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'performerId',
        'userIds',
        'type',
        'streamIds',
        'sessionId',
        'isStreaming',
        'totalViewer',
        'streamingTime',
        'startStreamTime',
        'lastStreamingTime',
        'createdAt',
        'updatedAt'
      ])
    );
  }

  toResponse(includePrivateInfo = false) {
    const publicInfo = {
      _id: this._id,
      isStreaming: this.isStreaming,
      totalViewer: this.totalViewer,
      streamingTime: this.streamingTime,
      startStreamTime: this.startStreamTime,
      lastStreamingTime: this.lastStreamingTime
    };
    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      performerId: this.performerId,
      userIds: this.userIds,
      type: this.type,
      streamIds: this.streamIds,
      sessionId: this.sessionId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}
