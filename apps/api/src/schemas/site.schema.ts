import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SiteDocument = HydratedDocument<Site>;

@Schema({ timestamps: true })
export class Site {
  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  address!: string;

  @Prop({ type: String, required: true, trim: true })
  title!: string;

  @Prop({ type: String, required: true, trim: true })
  author!: string;

  @Prop({ type: String, required: true })
  rawHtml!: string;

  @Prop({ type: String, required: true })
  sanitizedHtml!: string;

  @Prop({ type: String, required: true, default: '' })
  bodyText!: string;

  @Prop({ type: [String], default: [] })
  outgoingLinks!: string[];
}

export const SiteSchema = SchemaFactory.createForClass(Site);
