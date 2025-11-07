import { Schema } from 'mongoose';

export const StreamSchema = new Schema({
  performerId: Schema.Types.ObjectId,
  type: String,
  sessionId: String,
  isStreaming: { type: Boolean, default: false },
  userIds: [{ type: Schema.Types.ObjectId }],
  streamIds: [{ type: String }],
  categoryIds: [{
    type: Schema.Types.ObjectId
  }],
  startStreamTime: Date,
  lastStreamingTime: Date,
  streamingTime: {
    type: Number,
    default: 0
  },
  totalViewer: {
    type: Number,
    default: 0
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
