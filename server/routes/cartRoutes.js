const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem
} = require('../controllers/cartController');

router.use(protect);

router.post('/add', addToCart);
router.get('/', getCart);
router.put('/update/:productId', updateCartItem);
router.delete('/remove/:productId', removeCartItem);

module.exports = router;
