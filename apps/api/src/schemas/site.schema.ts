import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SiteDocument = HydratedDocument<Site>;

@Schema({ timestamps: true })
export class Site {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  address!: string;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true, trim: true })
  author!: string;

  @Prop({ required: true })
  rawHtml!: string;

  @Prop({ required: true })
  sanitizedHtml!: string;

  @Prop({ required: true, default: '' })
  bodyText!: string;

  @Prop({ type: [String], default: [] })
  outgoingLinks!: string[];
}

export const SiteSchema = SchemaFactory.createForClass(Site);
