import { Document } from 'mongoose';

export class ReporCategorytModel extends Document {
  title: string;

  slug: string;

  description: string;

  createdAt: Date;

  updatedAt: Date;
}
