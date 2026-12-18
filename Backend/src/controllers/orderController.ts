import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Order, IOrderItem } from '../models/Order';
import { Product } from '../models/Product';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendDeliveryEmail, sendOrderAcceptedEmail } from '../utils/sendEmail';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// @desc    Create new digital order (requires authenticated user with email)
// @route   POST /api/orders
// @access  Private
export const addOrder = async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const deliveryEmail = (user.email || '').trim().toLowerCase();
    if (!deliveryEmail || !EMAIL_REGEX.test(deliveryEmail)) {
      return res.status(400).json({
        message: 'A valid email address on your account is required for digital delivery.',
      });
    }

    const { items, productId, quantity, paymentMethod } = req.body;

    // Normalize either multi-item cart payload or legacy single productId payload
    const requestedItems: Array<{ productId: string; quantity: number }> = Array.isArray(items) && items.length > 0
      ? items.map((item: any) => ({
          productId: String(item.productId || item._id || ''),
          quantity: Math.max(1, Math.min(99, Number(item.quantity) || 1)),
        }))
      : productId
        ? [{ productId: String(productId), quantity: Math.max(1, Math.min(99, Number(quantity) || 1)) }]
        : [];

    if (requestedItems.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty. Add at least one product.' });
    }

    const orderItems: IOrderItem[] = [];
    let totalAmount = 0;

    for (const entry of requestedItems) {
      if (!mongoose.Types.ObjectId.isValid(entry.productId)) {
        return res.status(400).json({ message: 'Invalid product ID in cart' });
      }
      const product = await Product.findById(entry.productId);
      if (!product) {
        return res.status(404).json({ message: 'One or more products in your cart are no longer available' });
      }
      orderItems.push({
        product: product._id as mongoose.Types.ObjectId,
        title: product.title,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: entry.quantity,
      });
      totalAmount += product.price * entry.quantity;
    }

    const allowedMethods = ['COD', 'RAZORPAY', 'MANUAL'];
    const safePaymentMethod = allowedMethods.includes(paymentMethod) ? paymentMethod : 'MANUAL';

    const order = new Order({
      user: user._id,
      product: orderItems[0].product,
      items: orderItems,
      totalAmount,
      deliveryEmail,
      paymentMethod: safePaymentMethod,
      status: 'PENDING',
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req: AuthRequest, res: Response) => {
  try {
    const orders = await Order.find({ user: req.user!._id })
      .populate('product', 'title price imageUrl')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Public order status lookup (requires matching orderId + email)
// @route   POST /api/orders/track
// @access  Public
export const trackOrder = async (req: Request, res: Response) => {
  try {
    const { orderId, email } = req.body;
    if (!orderId || !email) {
      return res.status(400).json({ message: 'Order ID and email address are required' });
    }

    const normalizedId = String(orderId).trim();
    const normalizedEmail = String(email).trim().toLowerCase();

    if (!mongoose.Types.ObjectId.isValid(normalizedId)) {
      return res.status(400).json({ message: 'Please enter a valid full Order ID' });
    }

    const order = await Order.findOne({
      _id: normalizedId,
      deliveryEmail: normalizedEmail,
    }).populate('product', 'title price imageUrl');

    if (!order) {
      return res.status(404).json({ message: 'No order found matching that Order ID and email' });
    }

    res.json({
      _id: order._id,
      status: order.status,
      deliveryEmail: order.deliveryEmail,
      items: order.items,
      product: order.product,
      totalAmount: order.totalAmount,
      deliveryNote: order.deliveryNote,
      acceptedAt: order.acceptedAt,
      deliveredAt: order.deliveredAt,
      cancelledAt: order.cancelledAt,
      emailSent: order.emailSent,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (_req: AuthRequest, res: Response) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'id name email')
      .populate('product', 'id title price imageUrl')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin accepts a pending order
// @route   PUT /api/orders/:id/accept
// @access  Private/Admin
export const acceptOrder = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const order = await Order.findById(id)
      .populate('user', 'name email')
      .populate('product', 'title price imageUrl');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status !== 'PENDING') {
      return res.status(400).json({
        message: `Only PENDING orders can be accepted (current status: ${order.status})`,
      });
    }

    order.status = 'ACCEPTED';
    order.acceptedAt = new Date();
    const updatedOrder = await order.save();

    const user: any = order.user;
    const recipientEmail = order.deliveryEmail || user?.email;
    if (recipientEmail) {
      const emailItems =
        order.items && order.items.length > 0
          ? order.items.map((item) => ({ title: item.title, quantity: item.quantity }))
          : order.product
            ? [{ title: (order.product as any).title || 'Digital Product', quantity: 1 }]
            : [];
      await sendOrderAcceptedEmail(
        recipientEmail,
        user?.name || 'Customer',
        String(order._id),
        emailItems
      );
    }

    res.json(updatedOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin marks an accepted order as DELIVERED and sends email
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
export const updateOrderToDelivered = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const order = await Order.findById(id)
      .populate('user', 'name email')
      .populate('product', 'title digitalContent');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status !== 'ACCEPTED') {
      return res.status(400).json({
        message:
          order.status === 'PENDING'
            ? 'Please accept this order before marking it as delivered.'
            : `Order cannot be marked delivered from status ${order.status}.`,
      });
    }

    const user: any = order.user;
    const recipientEmail = order.deliveryEmail || user?.email;
    if (!recipientEmail || !EMAIL_REGEX.test(recipientEmail)) {
      return res.status(400).json({
        message: 'No valid customer email found for this order.',
      });
    }

    const { deliveryNote } = req.body || {};

    // Resolve digitalContent from DB products for all ordered items
    const productIds =
      order.items && order.items.length > 0
        ? order.items.map((item) => item.product)
        : order.product
          ? [(order.product as any)._id || order.product]
          : [];

    const dbProducts = await Product.find({ _id: { $in: productIds } }).select('title digitalContent');
    const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

    const deliveryItems =
      order.items && order.items.length > 0
        ? order.items.map((item) => ({
            title: item.title,
            quantity: item.quantity,
            digitalContent: productMap.get(String(item.product))?.digitalContent || '',
          }))
        : order.product
          ? [
              {
                title: (order.product as any).title || 'Digital Product',
                quantity: 1,
                digitalContent: (order.product as any).digitalContent || '',
              },
            ]
          : [];

    const emailResult = await sendDeliveryEmail(
      recipientEmail,
      user?.name || 'Customer',
      String(order._id),
      deliveryItems,
      deliveryNote ? String(deliveryNote).trim() : undefined
    );

    order.status = 'DELIVERED';
    order.deliveredAt = new Date();
    order.deliveryNote = deliveryNote ? String(deliveryNote).trim() : order.deliveryNote;
    order.emailSent = emailResult.sent;
    order.emailError = emailResult.error;

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin cancels a pending or accepted order
// @route   PUT /api/orders/:id/cancel
// @access  Private/Admin
export const cancelOrder = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const order = await Order.findById(id)
      .populate('user', 'name email')
      .populate('product', 'title price imageUrl');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status === 'DELIVERED' || order.status === 'CANCELLED') {
      return res.status(400).json({
        message: `Cannot cancel an order that is already ${order.status}.`,
      });
    }

    order.status = 'CANCELLED';
    order.cancelledAt = new Date();
    const { deliveryNote } = req.body || {};
    if (deliveryNote) {
      order.deliveryNote = String(deliveryNote).trim();
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
