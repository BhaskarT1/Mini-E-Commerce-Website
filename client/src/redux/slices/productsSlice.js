// productsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api'; // axios instance

// Fetch (you already have this)
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ page = 1, limit = 10, search = '', category = '' } = {}, { rejectWithValue }) => {
    try {
      const res = await api.get('/api/product', { params: { page, limit, search, category } });
      return res.data; 
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// Create product (multipart/form-data)
export const createProduct = createAsyncThunk(
  'products/createProduct',
  async ({ productData }, { rejectWithValue }) => {
    try {
      
      const res = await api.post('/api/product/add', productData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data; 
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// Update product (multipart/form-data optional)
export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/api/product/${id}`, productData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// Delete product
export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async ({ id }, { rejectWithValue }) => {
    try {
      const res = await api.delete(`/api/product/${id}`);
      return { id, message: res.data?.message || 'Deleted' };
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    total: 0,
    page: 1,
    limit: 10,
    loading: false,
    error: null,
    creating: false,
    updating: false,
    deleting: false
  },
  reducers: {
    setPage(state, action) { state.page = action.payload; },
    // optional: setItems / clearError etc
    clearError(state) { state.error = null; }
  },
  extraReducers(builder) {
    builder
      // FETCH
      .addCase(fetchProducts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        // backend returns { products, total } — fallback if older API returns array
        state.items = action.payload.products ?? action.payload;
        state.total = action.payload.total ?? state.items.length;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch products';
      })

      // CREATE
      .addCase(createProduct.pending, (state) => { state.creating = true; state.error = null; })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.creating = false;
        // add new product to top of list
        state.items.unshift(action.payload);
        state.total = (state.total || 0) + 1;
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload?.message || 'Failed to create product';
      })

      // UPDATE
      .addCase(updateProduct.pending, (state) => { state.updating = true; state.error = null; })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.updating = false;
        const updated = action.payload;
        const idx = state.items.findIndex(p => p._id === updated._id || p.id === updated.id);
        if (idx !== -1) state.items[idx] = updated;
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload?.message || 'Failed to update product';
      })

      // DELETE
      .addCase(deleteProduct.pending, (state) => { state.deleting = true; state.error = null; })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.deleting = false;
        state.items = state.items.filter(p => (p._id || p.id) !== action.payload.id);
        state.total = Math.max(0, (state.total || 1) - 1);
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload?.message || 'Failed to delete product';
      });
  }
});

export const { setPage, clearError } = productsSlice.actions;
export default productsSlice.reducer;
