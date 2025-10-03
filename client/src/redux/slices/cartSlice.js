import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/api/cart');
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, qty = 1 }, { rejectWithValue }) => {
    try {
      const res = await api.post('/api/cart/add', { productId, qty });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

export const updateCartQty = createAsyncThunk(
  'cart/updateCartQty',
  async ({ productId, qty }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/api/cart/update/${productId}`, { qty });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (productId, { rejectWithValue }) => {
    try {
      const res = await api.delete(`/api/cart/remove/${productId}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

const initialState = { items: [], loading: false, error: null };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCart: (state) => {
      state.items = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchCart.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchCart.fulfilled, (s, a) => {
        s.loading = false;
        s.items = a.payload.items || a.payload;
      })
      .addCase(fetchCart.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload?.message || 'Failed to load cart';
      })

      .addCase(addToCart.fulfilled, (s, a) => {
        s.items = a.payload.items || a.payload;
        s.loading = false;
      })
      .addCase(updateCartQty.fulfilled, (s, a) => {
        s.items = a.payload.items || a.payload;
        s.loading = false;
      })
      .addCase(removeFromCart.fulfilled, (s, a) => {
        s.items = a.payload.items || a.payload;
        s.loading = false;
      });
  },
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
