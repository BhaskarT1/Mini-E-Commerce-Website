const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true, default: 0 },
  category: String,
  stock: { type: Number, default: 0 },
  image: String, // cloudinary URL
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
