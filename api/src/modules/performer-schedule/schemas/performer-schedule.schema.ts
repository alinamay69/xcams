import { ObjectId } from 'mongodb';
import { Schema } from "mongoose";
import { STATUS } from 'src/kernel/constants';

export const PerformerScheduleSchema = new Schema({
    performerId: {
        type: ObjectId,
        index: true
    },
    title: {
        type: String
    },
    description: {
        type: String
    },
    isPrivate: {
        type: Boolean,
        default: false
    },
    price: {
        type: Number,
        min: 0,
        default: 0
    },
    status: {
        type: String,
        default: STATUS.ACTIVE
    },
    startAt: {
        type: Date,
        default: Date.now
    },
    endAt: {
        type: Date,
        default: Date.now
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
})