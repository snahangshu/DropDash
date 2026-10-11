import { Request, Response } from 'express';
import { Product } from '../models/Product';
import { AuthRequest } from '../middleware/authMiddleware';

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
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
      title, description, price, originalPrice, imageUrl, 
      images, colors, specifications, isNewArrival, isSellingFast, digitalContent,
      category, subCategory, sku, sourceApp, stock
    } = req.body;
    
    const product = new Product({
      title,
      description,
      price,
      originalPrice,
      imageUrl,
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
      stock: stock ? Number(stock) : 0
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
    const { 
      title, description, price, originalPrice, imageUrl, 
      images, colors, specifications, isNewArrival, isSellingFast, digitalContent,
      category, subCategory, sku, sourceApp, stock
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
      product.title = title ?? product.title;
      product.description = description ?? product.description;
      product.price = price ?? product.price;
      product.originalPrice = originalPrice ?? product.originalPrice;
      product.imageUrl = imageUrl ?? product.imageUrl;
      product.images = images ?? product.images;
      product.colors = colors ?? product.colors;
      product.specifications = specifications ?? product.specifications;
      product.isNewArrival = isNewArrival ?? product.isNewArrival;
      product.isSellingFast = isSellingFast ?? product.isSellingFast;
      product.digitalContent = digitalContent ?? product.digitalContent;
      product.category = category ?? product.category;
      product.subCategory = subCategory ?? product.subCategory;
      product.sku = sku ?? product.sku;
      product.sourceApp = sourceApp ?? product.sourceApp;
      product.stock = stock ?? product.stock;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (product) {
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
