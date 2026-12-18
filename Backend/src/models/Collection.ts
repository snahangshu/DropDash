import mongoose, { Document, Schema } from 'mongoose';

export interface ICollection extends Document {
  title: string;
  subtitle?: string;
  category: string;
  imageUrl: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const collectionSchema = new Schema<ICollection>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true },
    category: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    order: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const Collection = mongoose.model<ICollection>('Collection', collectionSchema);
