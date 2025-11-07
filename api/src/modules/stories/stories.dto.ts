import { Expose, Type } from 'class-transformer';
import { ObjectId } from 'mongodb';
import { PerformerDto } from '../performer/dtos';

export class Stories {
  @Expose()
    fileId: ObjectId;

  @Expose()
    filePath: string;

  @Expose()
    performerId: ObjectId;

  @Expose()
  @Type(() => PerformerDto)
    performerInfo: PerformerDto;

  @Expose()
    title: string;

  @Expose()
    description: string;

  @Expose()
    type: string;

  @Expose()
    expiredAt: Date;

  @Expose()
    createdAt: Date;

  @Expose()
    updatedAt: Date;

  @Expose()
    performer: any;
}
