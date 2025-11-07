import { Connection } from "mongoose";
import { MONGO_DB_PROVIDER } from "src/kernel";
import { customVideoSchema } from "../schemas/custom-video.schema";
import { UserCustomVideoRequest } from "../schemas/user-custom-video-request.schema";

export const CUSTOM_VIDEO_PROVIDER = 'CUSTOM_VIDEO_PROVIDER';
export const USER_CUSTOM_VIDEO_REQUEST_PROVIDER = 'USER_CUSTOM_VIDEO_REQUEST_PROVIDER';


export const customVideoProvider = [
  {
    provide: CUSTOM_VIDEO_PROVIDER,
    useFactory: (connection: Connection) => connection.model('performerCustomVideoRequest', customVideoSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: USER_CUSTOM_VIDEO_REQUEST_PROVIDER,
    useFactory: (connection: Connection) => connection.model('userCustomVideoRequest', UserCustomVideoRequest),
    inject: [MONGO_DB_PROVIDER]
  }
]