const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');

// helper to upload buffer to cloudinary
const uploadFromBuffer = (buffer, folder = 'mini-ecom') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder }, (err, res) => {
      if (err) return reject(err);
      resolve(res);
    });
    stream.end(buffer);
  });
};

// Create product
const createProduct = async (req, res) => {
  const { name, description, price, category, stock } = req.body;
  const product = new Product({ name, description, price, category, stock });

  if (req.file) {
    const uploaded = await uploadFromBuffer(req.file.buffer);
    product.image = uploaded.secure_url;
  }

  await product.save();
  res.status(201).json(product);
};

// Update product
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const prod = await Product.findById(id);
  if (!prod) return res.status(404).json({ message: 'Product not found' });

  const { name, description, price, category, stock } = req.body;
  if (name !== undefined) prod.name = name;
  if (description !== undefined) prod.description = description;
  if (price !== undefined) prod.price = price;
  if (category !== undefined) prod.category = category;
  if (stock !== undefined) prod.stock = stock;

  if (req.file) {
    const uploaded = await uploadFromBuffer(req.file.buffer);
    prod.image = uploaded.secure_url;
  }

  await prod.save();
  res.json(prod);
};

// Delete product
const deleteProduct = async (req, res) => {
  const { id } = req.params;
  const prod = await Product.findByIdAndDelete(id);
  if (!prod) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Deleted' });
};

// List products with search, category filter, pagination
const listProducts = async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);
  const search = req.query.search || '';
  const category = req.query.category || '';
  const all = req.query.all === 'true' || req.query.all === '1';

  const filter = {};
  if (search) filter.name = { $regex: search, $options: 'i' };
  if (category) {
    filter.category = { $regex: `^${category}$`, $options: "i" };
  }


  if (all) {
    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.json({ products, total: products.length });
  }

  const skip = (page - 1) * limit;
  const [products, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({ products, total });
};

// Get single product
const getProduct = async (req, res) => {
  const prod = await Product.findById(req.params.id);
  if (!prod) return res.status(404).json({ message: 'Not found' });
  res.json(prod);
};

module.exports = { createProduct, updateProduct, deleteProduct, listProducts, getProduct };
