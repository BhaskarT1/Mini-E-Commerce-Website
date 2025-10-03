const Cart = require('../models/Cart');
const Product = require('../models/Product');

// helper: populate cart items with product details
const populateCart = async (cart) => {
  // modern mongoose: cart.populate returns a promise
  await cart.populate('items.product');
  return cart;
};

const getCart = async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
    // properly populate newly created cart
    await cart.populate('items.product');
  }
  res.json(cart);
};

const addToCart = async (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  // compare safely whether items.product is an ObjectId or populated doc
  const idx = cart.items.findIndex(i => {
    const pid = (i.product && i.product._id) ? i.product._id.toString() : i.product.toString();
    return pid === productId.toString();
  });

  if (idx > -1) {
    cart.items[idx].qty = cart.items[idx].qty + Number(qty);
  } else {
    cart.items.push({ product: productId, qty: Number(qty) });
  }

  await cart.save();
  await cart.populate('items.product');
  res.json(cart);
};

const updateCartItem = async (req, res) => {
  const { productId } = req.params;
  const { qty } = req.body;
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });

  const idx = cart.items.findIndex(i => {
    const pid = (i.product && i.product._id) ? i.product._id.toString() : i.product.toString();
    return pid === productId.toString();
  });
  if (idx === -1) return res.status(404).json({ message: 'Item not found in cart' });

  cart.items[idx].qty = Number(qty) >= 1 ? Number(qty) : 1;
  await cart.save();
  await cart.populate('items.product');
  res.json(cart);
};

const removeCartItem = async (req, res) => {
  const { productId } = req.params;
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });

  cart.items = cart.items.filter(i => {
    const pid = (i.product && i.product._id) ? i.product._id.toString() : i.product.toString();
    return pid !== productId.toString();
  });

  await cart.save();
  await cart.populate('items.product');
  res.json(cart);
};

module.exports = { addToCart, getCart, updateCartItem, removeCartItem };
