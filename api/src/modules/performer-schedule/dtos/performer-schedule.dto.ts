import { Expose } from "class-transformer";
import { pick } from "lodash";
import { ObjectId } from 'mongodb';
import { PerformerDto } from "src/modules/performer/dtos";

export class PerformerScheduleDto {
    @Expose()
    _id: ObjectId

    @Expose()
    performerId: ObjectId;

    @Expose()
    performer: PerformerDto;

    @Expose()
    title: string;

    @Expose()
    price: number;

    @Expose()
    description: string;

    @Expose()
    status: string;

    @Expose()
    isPrivate: boolean;

    @Expose()
    startAt: Date;

    @Expose()
    endAt: Date;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;

    constructor(init?: Partial<PerformerScheduleDto>) {
        Object.assign(this, pick(init, [
          '_id',
          'performerId',
          'performer',
          'title',
          'price',
          'description',
          'status',
          'isPrivate',
          'startAt',
          'endAt',
          'createdAt',
          'updatedAt'
        ]));
    }
}