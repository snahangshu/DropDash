import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  videoUrl?: string;
  images?: string[];
  colors?: string[];
  specifications?: string[];
  isNewArrival?: boolean;
  isSellingFast?: boolean;
  digitalContent: string;
  category?: string;
  subCategory?: string;
  sku?: string;
  sourceApp?: string; // e.g., Meesho, AliExpress
  stock: number;
  rating: number;
  numReviews: number;
}

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    originalPrice: { type: Number },
    imageUrl: { type: String, required: true },
    videoUrl: { type: String },
    images: [{ type: String }],
    colors: [{ type: String }],
    specifications: [{ type: String }],
    isNewArrival: { type: Boolean, default: false },
    isSellingFast: { type: Boolean, default: false },
    digitalContent: { type: String, required: true },
    category: { type: String, default: 'Uncategorized' },
    subCategory: { type: String },
    sku: { type: String },
    sourceApp: { type: String },
    stock: { type: Number, required: true, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export const Product = mongoose.model<IProduct>('Product', productSchema);
