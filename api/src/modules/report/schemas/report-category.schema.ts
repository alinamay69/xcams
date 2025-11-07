import * as mongoose from "mongoose";

export const ReportCategorySchema = new mongoose.Schema({
  title: String,
  slug: String,
  description: String,

  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})