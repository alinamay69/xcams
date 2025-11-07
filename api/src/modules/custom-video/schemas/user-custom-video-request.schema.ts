import * as mongoose from "mongoose";

export const UserCustomVideoRequest = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId
  },
  performerId: {
    type: mongoose.Schema.Types.ObjectId
  },
  customVideoId: {
    type: mongoose.Schema.Types.ObjectId
  },
  fileId: {
    type: mongoose.Schema.Types.ObjectId
  },
  userNote: {
    type: String,
    default: ''
  },
  performerNote: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now()
  },
  updatedAt: {
    type: Date,
    default: Date.now()
  }
})