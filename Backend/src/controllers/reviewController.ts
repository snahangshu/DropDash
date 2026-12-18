import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Review } from '../models/Review';
import { Product } from '../models/Product';
import { Order } from '../models/Order';
import { AuthRequest } from '../middleware/authMiddleware';

const recalculateProductRating = async (productId: string) => {
  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const rating = stats.length > 0 ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const numReviews = stats.length > 0 ? stats[0].count : 0;

  await Product.findByIdAndUpdate(productId, { rating, numReviews });
  return { rating, numReviews };
};

// @desc    Get all reviews for a product
// @route   GET /api/products/:id/reviews
// @access  Public
export const getProductReviews = async (req: Request, res: Response) => {
  try {
    const productId = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const [reviews, product] = await Promise.all([
      Review.find({ product: productId }).sort({ createdAt: -1 }),
      Product.findById(productId).select('rating numReviews'),
    ]);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      rating: product.rating || 0,
      numReviews: product.numReviews || 0,
      reviews,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create or update a review for a product (logged-in user)
// @route   POST /api/products/:id/reviews
// @access  Private
export const upsertProductReview = async (req: AuthRequest, res: Response) => {
  try {
    const productId = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Please sign in to leave a review' });
    }

    const product = await Product.findById(productId).select('_id');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const numericRating = Number(req.body?.rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Please select a star rating between 1 and 5' });
    }

    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    if (comment.length < 3) {
      return res.status(400).json({ message: 'Please write a short comment (at least 3 characters)' });
    }
    if (comment.length > 1000) {
      return res.status(400).json({ message: 'Comment must be 1000 characters or less' });
    }

    // Check if the user has a delivered order for this product
    const deliveredOrder = await Order.findOne({
      user: user._id,
      status: 'DELIVERED',
      $or: [
        { product: product._id },
        { 'items.product': product._id },
      ],
    }).select('_id');

    const verifiedPurchase = Boolean(deliveredOrder);

    const existing = await Review.findOne({ product: product._id, user: user._id });
    let savedReview;

    if (existing) {
      existing.rating = Math.round(numericRating);
      existing.comment = comment;
      existing.userName = user.name || existing.userName;
      existing.verifiedPurchase = verifiedPurchase || existing.verifiedPurchase;
      savedReview = await existing.save();
    } else {
      savedReview = await Review.create({
        product: product._id,
        user: user._id,
        userName: user.name || 'Customer',
        rating: Math.round(numericRating),
        comment,
        verifiedPurchase,
      });
    }

    const summary = await recalculateProductRating(productId);
    res.status(existing ? 200 : 201).json({
      review: savedReview,
      ...summary,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a review (owner or Admin)
// @route   DELETE /api/products/:id/reviews/:reviewId
// @access  Private
export const deleteProductReview = async (req: AuthRequest, res: Response) => {
  try {
    const productId = String(req.params.id);
    const reviewId = String(req.params.reviewId);

    if (!mongoose.Types.ObjectId.isValid(productId) || !mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const review = await Review.findOne({ _id: reviewId, product: productId });
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const isOwner = String(review.user) === String(req.user?._id);
    const isAdmin = req.user?.role === 'ADMIN';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    await review.deleteOne();
    const summary = await recalculateProductRating(productId);

    res.json({ message: 'Review deleted', ...summary });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
