export interface ICustomVideoRequest {
  _id: string;
  title: string;
  description: string;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserRequestCustomVideo {
  _id: string;
  userId: string;
  performerId: string;
  fileId: string;
  customVideoId: string;
  userNote: string;
  performerNote: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}
