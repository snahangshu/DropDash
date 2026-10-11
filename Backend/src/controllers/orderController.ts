import { Request, Response } from 'express';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendDeliveryEmail } from '../utils/sendEmail';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const addOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, paymentMethod } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'No product ID provided' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const order = new Order({
      user: req.user!._id,
      product: productId,
      paymentMethod: paymentMethod || 'COD',
      status: 'PENDING',
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req: AuthRequest, res: Response) => {
  try {
    const orders = await Order.find({ user: req.user!._id }).populate('product', 'title price');
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    const orders = await Order.find({}).populate('user', 'id name email').populate('product', 'id title price');
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status to DELIVERED and send email
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
export const updateOrderToDelivered = async (req: AuthRequest, res: Response) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('product', 'title digitalContent');

    if (order) {
      order.status = 'DELIVERED';
      const updatedOrder = await order.save();

      // Send Email with digital content
      const user: any = order.user;
      const product: any = order.product;

      await sendDeliveryEmail(
        user.email,
        user.name,
        product.title,
        product.digitalContent
      );

      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
