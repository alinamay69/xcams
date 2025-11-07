import { ObjectId } from 'mongodb';
import { Document } from "mongoose";

export class PerformerScheduleModel extends Document {
    performerId: ObjectId;

    title: string;

    description: string;

    isPrivate: boolean;

    price: number;

    status: string;

    startAt: Date;

    endAt: Date;

    createdAt: Date;

    updatedAt: Date;
}