import { ObjectId } from "mongodb";
import * as mongoose from "mongoose";

export const crowdfundingSchema = new mongoose.Schema({
  title: String,
  descriptions: String,
  token: {
    type: Number,
    default: 0
  },
  remainingToken: {
    type: Number,
    default: 0
  },
  performerId: {type: ObjectId, index: true},
  contributes: [{
    type: ObjectId
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})