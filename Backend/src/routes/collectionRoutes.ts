import express from 'express';
import {
  getCollections,
  createCollection,
  updateCollection,
  deleteCollection,
} from '../controllers/collectionController';
import { protect, admin } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/')
  .get(getCollections)
  .post(protect, admin, createCollection);

router.route('/:id')
  .put(protect, admin, updateCollection)
  .delete(protect, admin, deleteCollection);

export default router;
