const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const multer = require('multer');
const {
  createProduct,
  updateProduct,
  deleteProduct,
  listProducts,
  getProduct
} = require('../controllers/productController');

// multer memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.get('/', listProducts);
router.get('/:id', getProduct);

router.post('/add', protect, admin, upload.single('image'), createProduct);
router.put('/:id', protect, admin, upload.single('image'), updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

module.exports = router;
