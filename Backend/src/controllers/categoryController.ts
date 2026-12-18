import { Request, Response } from 'express';
import { Category } from '../models/Category';
import { Product } from '../models/Product';
import { Collection } from '../models/Collection';
import { AuthRequest } from '../middleware/authMiddleware';

// @desc    Get all categories (merged from Category table, Products, and Collections)
// @route   GET /api/categories
// @access  Public
export const getCategories = async (_req: Request, res: Response) => {
  try {
    const [saved, productCats, collectionCats] = await Promise.all([
      Category.find({}).sort({ name: 1 }),
      Product.distinct('category'),
      Collection.distinct('category'),
    ]);

    const nameSet = new Map<string, { _id?: string; name: string }>();

    saved.forEach((c) => {
      const key = c.name.trim().toLowerCase();
      if (key) nameSet.set(key, { _id: String(c._id), name: c.name.trim() });
    });

    [...productCats, ...collectionCats].forEach((raw) => {
      if (!raw || typeof raw !== 'string') return;
      const trimmed = raw.trim();
      const key = trimmed.toLowerCase();
      if (key && !nameSet.has(key)) {
        nameSet.set(key, { name: trimmed });
      }
    });

    const list = Array.from(nameSet.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new category (Admin)
// @route   POST /api/categories
// @access  Private/Admin
export const createCategory = async (req: AuthRequest, res: Response) => {
  try {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!rawName) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    if (rawName.length > 60) {
      return res.status(400).json({ message: 'Category name must be 60 characters or less' });
    }

    const existing = await Category.findOne({
      name: { $regex: new RegExp(`^${rawName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    });
    if (existing) {
      return res.status(200).json(existing);
    }

    const created = await Category.create({ name: rawName });
    res.status(201).json(created);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
