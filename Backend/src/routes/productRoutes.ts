import express from 'express';
import {
  getProducts,
  getAdminProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController';
import {
  getProductReviews,
  upsertProductReview,
  deleteProductReview,
} from '../controllers/reviewController';
import { protect, admin } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/')
  .get(getProducts)
  .post(protect, admin, createProduct);

router.route('/admin').get(protect, admin, getAdminProducts);

router.route('/:id/reviews')
  .get(getProductReviews)
  .post(protect, upsertProductReview);

router.route('/:id/reviews/:reviewId')
  .delete(protect, deleteProductReview);

router.route('/:id')
  .get(getProductById)
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);

export default router;
