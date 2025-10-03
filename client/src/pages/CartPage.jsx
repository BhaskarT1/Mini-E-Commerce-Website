import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCart,
  updateCartQty,
  removeFromCart
} from '../redux/slices/cartSlice';
import { useNavigate } from 'react-router-dom';
import { FaTrash, FaMinus, FaPlus } from 'react-icons/fa';
import { toast } from "react-toastify";


export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items = [], loading } = useSelector((s) => s.cart);
  const user = useSelector((s) => s.auth.user);

  // local qty state to let user type then debounce update
  const [localQty, setLocalQty] = useState({});

  useEffect(() => {
    dispatch(fetchCart());
    // populate localQty from cart items
    setLocalQty(prev => {
      const next = { ...prev };
      items.forEach(it => { next[it.product._id] = it.qty; });
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keep localQty in sync if items change (e.g., after add/remove)
  useEffect(() => {
    const next = {};
    items.forEach(it => { next[it.product._id] = it.qty; });
    setLocalQty(next);
  }, [items]);

  // debounce updates: when localQty changes, wait 400ms before dispatching update
  useEffect(() => {
    const timers = [];
    Object.entries(localQty).forEach(([productId, qty]) => {
      const t = setTimeout(() => {
        // find current cart item qty to avoid redundant requests
        const current = items.find(i => i.product._id === productId)?.qty;
        if (current !== undefined && Number(current) !== Number(qty)) {
          // only update if qty >=1
          const newQty = Number(qty) >= 1 ? Number(qty) : 1;
          dispatch(updateCartQty({ productId, qty: newQty }));
        }
      }, 400);
      timers.push(t);
    });
    return () => timers.forEach(t => clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localQty]);

 const handleRemove = async (productId) => {
   if (!confirm("Remove this item from cart?")) return;
   await dispatch(removeFromCart(productId));
   toast.success("Item removed from cart");
 };

 const increment = (id) => {
   setLocalQty((p) => ({ ...p, [id]: Number(p[id] || 1) + 1 }));
   toast.info("Quantity increased");
 };

 const decrement = (id) => {
   setLocalQty((p) => {
     const next = Number(p[id] || 1) - 1;
     return { ...p, [id]: next >= 1 ? next : 1 };
   });
   toast.info("Quantity decreased");
 };
 const onChangeQty = (id, value) => {
   const num = Number(value);
   if (Number.isNaN(num)) return;
   setLocalQty((p) => ({ ...p, [id]: num }));
 };

  const subtotal = useMemo(() => {
    return items.reduce((s, it) => s + (it.product.price || 0) * (it.qty || 0), 0);
  }, [items]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-center">
        <h2 className="text-xl font-semibold mb-3">You need to sign in</h2>
        <p className="text-gray-600 mb-4">Sign in or create an account to view your cart and checkout.</p>
        <div className="flex justify-center gap-3">
          <button onClick={() => navigate('/login')} className="px-5 py-2 bg-indigo-600 text-white rounded">Sign in</button>
          <button onClick={() => navigate('/register')} className="px-5 py-2 border rounded">Register</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-2xl font-semibold mb-4">Your Cart</h1>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 rounded animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded p-6 text-center shadow">
          <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
          <p className="text-gray-600 mb-4">Browse products and add them to your cart.</p>
          <button onClick={() => navigate('/')} className="px-4 py-2 bg-indigo-600 text-white rounded">Browse products</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items list */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((it) => (
              <div key={it.product._id} className="bg-white p-4 rounded shadow flex gap-4 items-center">
                <img src={it.product.image || '/placeholder.png'} alt={it.product.name} className="w-28 h-28 object-cover rounded" />

                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold">{it.product.name}</div>
                      <div className="text-sm text-gray-500">₹ {it.product.price}</div>
                      <div className="text-xs text-gray-400 mt-1">Category: {it.product.category || '—'}</div>
                    </div>

                    <button onClick={() => handleRemove(it.product._id)} className="text-rose-600 text-sm flex items-center gap-2">
                      <FaTrash /> Remove
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    {/* qty controls */}
                    <div className="flex items-center border rounded">
                      <button onClick={() => decrement(it.product._id)} className="px-3 py-2">
                        <FaMinus />
                      </button>
                      <input
                        value={localQty[it.product._id] ?? it.qty}
                        onChange={(e) => onChangeQty(it.product._id, e.target.value)}
                        className="w-16 text-center p-2 outline-none"
                        type="number"
                        min="1"
                      />
                      <button onClick={() => increment(it.product._id)} className="px-3 py-2">
                        <FaPlus />
                      </button>
                    </div>

                    <div className="text-sm text-gray-600">Subtotal: <span className="font-medium">₹ {(it.product.price * it.qty).toFixed(2)}</span></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="bg-white p-4 rounded shadow h-fit">
            <h3 className="font-semibold text-lg">Order summary</h3>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <div>Items</div>
                <div>{items.reduce((s, i) => s + i.qty, 0)}</div>
              </div>

              <div className="flex justify-between text-sm">
                <div>Subtotal</div>
                <div>₹ {subtotal.toFixed(2)}</div>
              </div>

              <div className="flex justify-between text-sm">
                <div>Shipping</div>
                <div className="text-gray-500">Calculated at checkout</div>
              </div>

              <div className="border-t pt-3 flex justify-between items-center">
                <div className="text-lg font-semibold">Total</div>
                <div className="text-lg font-bold">₹ {subtotal.toFixed(2)}</div>
              </div>

              <button
                onClick={() => alert('Checkout flow not implemented yet')}
                className="w-full mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Proceed to checkout
              </button>

              <button onClick={() => navigate('/')} className="w-full mt-2 px-4 py-2 border rounded">
                Continue shopping
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
