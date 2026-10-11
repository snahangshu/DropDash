import mongoose, { Document, Schema } from 'mongoose';

export interface IOrder extends Document {
  user: mongoose.Schema.Types.ObjectId;
  product: mongoose.Schema.Types.ObjectId;
  status: 'PENDING' | 'DELIVERED';
  paymentMethod: 'COD' | 'RAZORPAY';
}

const orderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    status: { type: String, enum: ['PENDING', 'DELIVERED'], default: 'PENDING' },
    paymentMethod: { type: String, enum: ['COD', 'RAZORPAY'], default: 'COD' },
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', orderSchema);
