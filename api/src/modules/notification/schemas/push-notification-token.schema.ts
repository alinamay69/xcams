// import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema } from 'mongoose';

// @Schema()
// export class PushNotificationToken {
//   @Prop({
//     type: MongooseSchema.Types.ObjectId,
//     index: true
//   })
//   userId: ObjectId;

//   @Prop()
//   userType: string;

//   @Prop()
//   userAgent: string;

//   @Prop()
//   registrationToken: string;

//   @Prop({
//     type: Date,
//     default: Date.now
//   })
//   createdAt: Date;

//   @Prop({
//     type: Date,
//     default: Date.now
//   })
//   updatedAt: Date;
// }

// export type PushNotificationTokenDocument = HydratedDocument<PushNotificationToken>;
// export const PushNotificationTokenSchema = SchemaFactory.createForClass(PushNotificationToken);

export const PushNotificationTokenSchema = new MongooseSchema({
  userId: {
    type: MongooseSchema.Types.ObjectId,
    index: true
  },
  userType: String,
  userAgent: String,
  registrationToken: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

