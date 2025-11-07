import * as mongoose from 'mongoose';

export const PerformerStatsSchema = new mongoose.Schema({
  performerId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true
  },
  totalNumberOfItemsSold: {
    type: Number,
    default: 0
  },
  totalProductsSold: {
    type: Number,
    default: 0
  },
  totalPPVVideoSold: {
    type: Number,
    default: 0
  },
  totalPPVGallerySold: {
    type: Number,
    default: 0
  },
  year: {
    type: Number,
    index: true
  },
  month: {
    type: Number,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'performerstats'
});
