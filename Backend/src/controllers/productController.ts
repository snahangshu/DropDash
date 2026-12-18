import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Product } from '../models/Product';
import { AuthRequest } from '../middleware/authMiddleware';

// @desc    Fetch all products (public - hides paid digitalContent)
// @route   GET /api/products
// @access  Public
export const getProducts = async (_req: Request, res: Response) => {
  try {
    const products = await Product.find({})
      .select('-digitalContent')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch all products including digitalContent (Admin only)
// @route   GET /api/products/admin
// @access  Private/Admin
export const getAdminProducts = async (_req: AuthRequest, res: Response) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch single product (public - hides paid digitalContent)
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const product = await Product.findById(id).select('-digitalContent');
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      description,
      price,
      originalPrice,
      imageUrl,
      videoUrl,
      images,
      colors,
      specifications,
      isNewArrival,
      isSellingFast,
      digitalContent,
      category,
      subCategory,
      sku,
      sourceApp,
      stock,
    } = req.body;

    if (!title || !description || !imageUrl || !digitalContent) {
      return res.status(400).json({
        message: 'Title, description, image URL, and digital delivery content are required',
      });
    }

    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ message: 'Price must be a valid non-negative number' });
    }

    const numericStock = stock !== undefined ? Number(stock) : 0;
    if (Number.isNaN(numericStock) || numericStock < 0) {
      return res.status(400).json({ message: 'Stock must be a valid non-negative number' });
    }

    const product = new Product({
      title: String(title).trim(),
      description: String(description).trim(),
      price: numericPrice,
      originalPrice: originalPrice !== undefined && originalPrice !== '' ? Number(originalPrice) : undefined,
      imageUrl: String(imageUrl).trim(),
      videoUrl: videoUrl ? String(videoUrl).trim() : undefined,
      images,
      colors,
      specifications,
      isNewArrival: Boolean(isNewArrival),
      isSellingFast: Boolean(isSellingFast),
      digitalContent: String(digitalContent).trim(),
      category: category ? String(category).trim() : 'Digital',
      subCategory: subCategory ? String(subCategory).trim() : undefined,
      sku: sku ? String(sku).trim() : undefined,
      sourceApp: sourceApp ? String(sourceApp).trim() : undefined,
      stock: numericStock,
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const {
      title,
      description,
      price,
      originalPrice,
      imageUrl,
      videoUrl,
      images,
      colors,
      specifications,
      isNewArrival,
      isSellingFast,
      digitalContent,
      category,
      subCategory,
      sku,
      sourceApp,
      stock,
    } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (price !== undefined) {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ message: 'Price must be a valid non-negative number' });
      }
      product.price = numericPrice;
    }

    if (stock !== undefined) {
      const numericStock = Number(stock);
      if (Number.isNaN(numericStock) || numericStock < 0) {
        return res.status(400).json({ message: 'Stock must be a valid non-negative number' });
      }
      product.stock = numericStock;
    }

    product.title = title !== undefined ? String(title).trim() : product.title;
    product.description = description !== undefined ? String(description).trim() : product.description;
    product.originalPrice =
      originalPrice !== undefined && originalPrice !== ''
        ? Number(originalPrice)
        : product.originalPrice;
    product.imageUrl = imageUrl !== undefined ? String(imageUrl).trim() : product.imageUrl;
    product.videoUrl = videoUrl !== undefined ? (String(videoUrl).trim() || undefined) : product.videoUrl;
    product.images = images ?? product.images;
    product.colors = colors ?? product.colors;
    product.specifications = specifications ?? product.specifications;
    product.isNewArrival = isNewArrival ?? product.isNewArrival;
    product.isSellingFast = isSellingFast ?? product.isSellingFast;
    product.digitalContent =
      digitalContent !== undefined ? String(digitalContent).trim() : product.digitalContent;
    product.category = category ?? product.category;
    product.subCategory = subCategory ?? product.subCategory;
    product.sku = sku ?? product.sku;
    product.sourceApp = sourceApp ?? product.sourceApp;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const product = await Product.findByIdAndDelete(id);
    if (product) {
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
