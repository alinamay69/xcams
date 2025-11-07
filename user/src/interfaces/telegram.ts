export interface IChannel {
  _id: string;
  channelName: string,
  chatId: string,
  status: string
  botToken: string;
}

export interface IBot {
  _id: string;
  username: string,
  token: string
}
