import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Collection } from '../models/Collection';
import { AuthRequest } from '../middleware/authMiddleware';

// @desc    Fetch all curated collections (public)
// @route   GET /api/collections
// @access  Public
export const getCollections = async (_req: Request, res: Response) => {
  try {
    const collections = await Collection.find({}).sort({ order: 1, createdAt: 1 });
    res.json(collections);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a curated collection card (Admin)
// @route   POST /api/collections
// @access  Private/Admin
export const createCollection = async (req: AuthRequest, res: Response) => {
  try {
    const { title, subtitle, category, imageUrl, order } = req.body;

    if (!title || !category || !imageUrl) {
      return res.status(400).json({
        message: 'Title, category, and image URL are required',
      });
    }

    const collection = new Collection({
      title: String(title).trim(),
      subtitle: subtitle ? String(subtitle).trim() : undefined,
      category: String(category).trim(),
      imageUrl: String(imageUrl).trim(),
      order: order !== undefined ? Number(order) : 1,
    });

    const created = await collection.save();
    res.status(201).json(created);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a curated collection card (Admin)
// @route   PUT /api/collections/:id
// @access  Private/Admin
export const updateCollection = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid collection ID' });
    }

    const collection = await Collection.findById(id);
    if (!collection) {
      return res.status(404).json({ message: 'Collection not found' });
    }

    const { title, subtitle, category, imageUrl, order } = req.body;

    if (title !== undefined) collection.title = String(title).trim();
    if (subtitle !== undefined) collection.subtitle = String(subtitle).trim();
    if (category !== undefined) collection.category = String(category).trim();
    if (imageUrl !== undefined) collection.imageUrl = String(imageUrl).trim();
    if (order !== undefined) collection.order = Number(order) || 1;

    const updated = await collection.save();
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a curated collection card (Admin)
// @route   DELETE /api/collections/:id
// @access  Private/Admin
export const deleteCollection = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid collection ID' });
    }

    const deleted = await Collection.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Collection not found' });
    }

    res.json({ message: 'Collection removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
