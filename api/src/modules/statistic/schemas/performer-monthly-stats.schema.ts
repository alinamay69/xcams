import * as mongoose from 'mongoose';

const performerMonthlyStatsSchema = new mongoose.Schema({
  performerId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  year: {
    type: Number,
    index: true
  },
  month: {
    type: Number,
    index: true
  },
  totalEarning: {
    type: Number,
    default: 0
  },
  totalNewContents: {
    type: Number,
    default: 0
  },
  totalAllLikes: {
    type: Number,
    default: 0
  },
  totalTips: {
    type: Number,
    default: 0
  },
  totalStreamingTime: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  totalVideos: {
    type: Number,
    default: 0
  },
  totalPhotos: {
    type: Number,
    default: 0
  },
  totalGalleries: {
    type: Number,
    default: 0
  },
  totalProducts: {
    type: Number,
    default: 0
  }
});

export const PerformerMonthlyStatsSchema = performerMonthlyStatsSchema;
