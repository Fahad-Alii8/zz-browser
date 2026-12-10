import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type VisitDocument = HydratedDocument<Visit>;
export type VisitHow = 'typed' | 'link' | 'search' | 'history' | 'publish';

@Schema()
export class Visit {
  @Prop({ type: String, unique: true, sparse: true })
  seedKey?: string;

  @Prop({ type: String, required: true, index: true })
  person!: string;

  @Prop({ type: String, required: true })
  address!: string;

  @Prop({ type: String, required: true })
  title!: string;

  @Prop({
    type: String,
    required: true,
    enum: ['typed', 'link', 'search', 'history', 'publish'],
  })
  how!: VisitHow;

  @Prop({ type: Boolean, required: true })
  found!: boolean;

  @Prop({ type: Date, required: true, index: true })
  timestamp!: Date;
}

export const VisitSchema = SchemaFactory.createForClass(Visit);
