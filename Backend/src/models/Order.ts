import mongoose, { Document, Schema } from 'mongoose';

export type OrderStatus = 'PENDING' | 'ACCEPTED' | 'DELIVERED' | 'CANCELLED';

export interface IOrderItem {
  product: mongoose.Types.ObjectId;
  title: string;
  price: number;
  imageUrl?: string;
  quantity: number;
}

export interface IOrder extends Document {
  user: mongoose.Types.ObjectId;
  // Legacy single-product reference kept optional for backward compatibility with older records
  product?: mongoose.Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  deliveryEmail: string;
  status: OrderStatus;
  paymentMethod: 'COD' | 'RAZORPAY' | 'MANUAL';
  acceptedAt?: Date;
  deliveredAt?: Date;
  cancelledAt?: Date;
  deliveryNote?: string;
  emailSent: boolean;
  emailError?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    imageUrl: { type: String },
    quantity: { type: Number, required: true, min: 1, default: 1 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: Schema.Types.ObjectId, ref: 'Product' },
    items: { type: [orderItemSchema], default: [] },
    totalAmount: { type: Number, required: true, default: 0, min: 0 },
    deliveryEmail: { type: String, required: true, trim: true, lowercase: true },
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'DELIVERED', 'CANCELLED'],
      default: 'PENDING',
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'RAZORPAY', 'MANUAL'],
      default: 'MANUAL',
    },
    acceptedAt: { type: Date },
    deliveredAt: { type: Date },
    cancelledAt: { type: Date },
    deliveryNote: { type: String, trim: true },
    emailSent: { type: Boolean, default: false },
    emailError: { type: String },
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', orderSchema);
