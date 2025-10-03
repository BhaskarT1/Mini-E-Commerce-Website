import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../redux/slices/productsSlice';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import { addToCart as addToCartThunk } from '../redux/slices/cartSlice';

export default function Home() {
  const dispatch = useDispatch();
  const { items: products = [], total = 0, loading } = useSelector((s) => s.products);
  const [page, setPage] = useState(1);
  const limit = 10; // 10 cards per page (as requested)

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // simple debounce: update debouncedSearch 400ms after user stops typing
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  // optional category filter; you can change categories to dynamic later
  const [category, setCategory] = useState('');

  // fetch products whenever page, limit, debouncedSearch, or category change
  useEffect(() => {
    dispatch(fetchProducts({ page, limit, search: debouncedSearch, category }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, page, limit, debouncedSearch, category]);

  // total pages calculation
  const totalPages = useMemo(() => Math.max(1, Math.ceil((total || 0) / limit)), [total, limit]);

  const onAddToCart = async (productId) => {
    // if user is not logged in, your thunk should handle auth error or you can check auth slice
    await dispatch(addToCartThunk({ productId, qty: 1 }));
  };

  return (
    <div className="space-y-6">
      {/* Search + filters */}
      <div className="flex flex-col md:flex-row items-start md:items-center gap-3 md:gap-4">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search products by name..."
          className="flex-1 p-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2"
        />

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="p-3 border rounded-lg"
        >
          <option value="">All categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Books">Books</option>
          <option value="Fashion">Fashion</option>
        </select>

        <div className="ml-auto text-sm text-gray-600">
          Showing <span className="font-medium">{products.length}</span> items —
          Page <span className="font-medium">{page}</span> of{" "}
          <span className="font-medium">{totalPages}</span>
        </div>
      </div>

      {/* Product grid */}
      <div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: limit }).map((_, i) => (
              <div
                key={i}
                className="h-56 bg-gray-100 animate-pulse rounded-lg"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.length ? (
              products.map((p) => (
                <ProductCard key={p._id} product={p} onAdd={onAddToCart} />
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-gray-600">
                No products found. Try a different search or category.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={totalPages}
        onPage={(p) => setPage(p)}
      />
    </div>
  );
}
