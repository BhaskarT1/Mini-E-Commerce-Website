import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaTrash, FaEdit, FaPlus, FaUpload } from "react-icons/fa";
import { toast } from "react-toastify";

import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../redux/slices/productsSlice"; // adjust path if needed

export default function AdminPanel() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const handleChooseClick = () => {
    fileInputRef.current?.click();
  };
  const handleRemoveImage = () => {
    if (form.imagePreview && form.imageFile)
      URL.revokeObjectURL(form.imagePreview);
    // clear form image fields
    setForm((s) => ({ ...s, imageFile: null, imagePreview: "" }));
    // also clear the file input value so same file can be re-selected if needed
    if (fileInputRef.current) fileInputRef.current.value = "";
  };
  // redux state
  const {
    items: products = [],
    total = 0,
    page: reduxPage = 1,
    limit: reduxLimit = 10,
    loading,
    creating,
    updating,
    deleting,
    error: reduxError,
  } = useSelector((state) => state.products || {});

  // local pagination (keeps your local page state but syncs with fetch)
  const [page, setPage] = useState(reduxPage || 1);
  const limit = reduxLimit || 10;

  // form state
  const emptyForm = {
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
    imageFile: null,
    imagePreview: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // load products when page changes
  useEffect(() => {
    const p = page || 1;
    dispatch(fetchProducts({ page: p, limit }))
      .unwrap?.()
      .catch(() => {}); // ignore error, handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, page, limit]);

  // show redux errors as toast
  useEffect(() => {
    if (reduxError) toast.error(reduxError);
  }, [reduxError]);

  // handle form changes
  const onChange = (key, value) => {
    setForm((s) => ({ ...s, [key]: value }));
  };

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      if (form.imagePreview) URL.revokeObjectURL(form.imagePreview);
      setForm((s) => ({
        ...s,
        imageFile: null,
        imagePreview: "",
        fileName: "",
      }));
      return;
    }
    const url = URL.createObjectURL(file);
    setForm((s) => ({
      ...s,
      imageFile: file,
      imagePreview: url,
      fileName: file.name,
    }));
  };

  const resetForm = () => {
    if (form.imagePreview && form.imageFile)
      URL.revokeObjectURL(form.imagePreview);
    setForm(emptyForm);
    setEditingId(null);
    setFormLoading(false);
  };

  // submit create or update
  const submit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.price) {
      toast.error("Name and price are required.");
      return;
    }

    try {
      setFormLoading(true);

      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("description", form.description);
      fd.append("price", form.price);
      const toTitle = (s) =>
        s
          .trim()
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase());
      fd.append("category", toTitle(form.category));

      fd.append("stock", form.stock);
      if (form.imageFile) fd.append("image", form.imageFile);

      if (editingId) {
        // update
        await dispatch(
          updateProduct({ id: editingId, productData: fd })
        ).unwrap();
        toast.success("Product updated successfully.");
      } else {
        // create
        await dispatch(createProduct({ productData: fd })).unwrap();
        toast.success("Product created successfully.");
        // after creating, jump to first page to see new item (optional)
        setPage(1);
      }

      resetForm();
      // refresh current page
      dispatch(fetchProducts({ page, limit })).catch(() => {});
    } catch (err) {
      // thunk rejected with payload or error
      const msg = err?.message || err?.error || "Submit failed";
      toast.error(msg);
    } finally {
      setFormLoading(false);
    }
  };

  // start editing a product (populate form)
  const startEdit = (p) => {
    setEditingId(p._id || p.id);
    setForm({
      name: p.name || "",
      description: p.description || "",
      price: p.price ?? "",
      category: p.category || "",
      stock: p.stock ?? "",
      imageFile: null,
      imagePreview: p.image || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // delete product
  const remove = async (id) => {
    if (!window.confirm("Delete this product? This action cannot be undone."))
      return;
    try {
      // dispatch delete
      await dispatch(deleteProduct({ id })).unwrap();
      toast.success("Product deleted.");

      // if deleting reduces total pages, adjust page
      const afterTotal = Math.max(0, (total || 0) - 1);
      const afterPages = Math.max(1, Math.ceil(afterTotal / limit));
      if (page > afterPages) setPage(afterPages);
      else dispatch(fetchProducts({ page, limit })).catch(() => {});
    } catch (err) {
      const msg = err?.message || err?.error || "Delete failed";
      toast.error(msg);
    }
  };

  // pagination helpers
  const totalPages = Math.max(1, Math.ceil((total || 0) / limit));
  const goToPage = (p) => {
    if (p < 1 || p > totalPages) return;
    setPage(p);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin Panel</h1>
        <div className="text-sm text-gray-500">
          Manage products — page {page} of {totalPages}
        </div>
      </header>

      {/* Form */}
      <div className="bg-white p-4 rounded shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium">
            {editingId ? "Edit product" : "Add product"}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                resetForm();
              }}
              className="text-sm px-3 py-1 border rounded"
            >
              Reset
            </button>
          </div>
        </div>

        <form
          onSubmit={submit}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div className="md:col-span-2 space-y-3">
            <div>
              <label className="text-sm font-medium">Name *</label>
              <input
                value={form.name}
                onChange={(e) => onChange("name", e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => onChange("description", e.target.value)}
                className="w-full p-2 border rounded"
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Price *</label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => onChange("price", e.target.value)}
                  className="w-full p-2 border rounded"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Stock</label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => onChange("stock", e.target.value)}
                  className="w-full p-2 border rounded"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Category</label>
              <input
                value={form.category}
                onChange={(e) => onChange("category", e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
          </div>

          {/* Image upload & submit */}
          
          <div className="space-y-3 flex flex-col items-stretch mt-6">
            <div
              className="border rounded p-2 h-48 flex items-center justify-center overflow-hidden bg-gray-50"
              aria-label="Product image preview"
            >
              {form.imagePreview ? (
                <img
                  src={form.imagePreview}
                  alt="preview"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <div className="text-center text-gray-400">
                  <FaUpload className="mx-auto text-3xl" />
                  <div className="text-xs mt-2">No image selected</div>
                </div>
              )}
            </div>

            {/* hidden file input triggered by buttons below */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onFileChange}
              className="hidden"
              aria-hidden="true"
            />

            {/* controls: choose, filename, remove */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleChooseClick}
                className="px-3 py-2 border rounded bg-white hover:bg-gray-50 text-sm flex items-center gap-2"
                aria-label="Choose image from your device"
              >
                <FaUpload />
                <span>Choose image</span>
              </button>

              <div className="flex-1 text-sm text-gray-700 truncate">
                {form.imageFile ? (
                  <span title={form.imageFile.name}>{form.imageFile.name}</span>
                ) : form.imagePreview ? (
                  // if preview came from an existing image url (editing), show a friendly name
                  <span className="text-gray-500">Using existing image</span>
                ) : (
                  <span className="text-gray-400">No file chosen</span>
                )}
              </div>

              {form.imageFile || form.imagePreview ? (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="px-3 py-2 border rounded text-sm text-rose-600"
                  aria-label="Remove selected image"
                >
                  Remove
                </button>
              ) : null}
            </div>

            <div className="mt-auto flex gap-2">
              <button
                type="submit"
                disabled={formLoading || creating || updating}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded"
              >
                {formLoading || creating || updating
                  ? editingId
                    ? "Updating..."
                    : "Creating..."
                  : editingId
                  ? "Update product"
                  : "Create product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Products list */}
      <div className="bg-white p-4 rounded shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium">Products</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setPage(1);
                dispatch(fetchProducts({ page: 1, limit })).catch(() => {});
              }}
              className="px-3 py-1 border rounded text-sm"
            >
              Refresh
            </button>
            <button
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="px-3 py-1 bg-indigo-600 text-white rounded text-sm flex items-center gap-2"
            >
              <FaPlus /> New
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500">
                    <th className="p-2">#</th>
                    <th className="p-2">Product</th>
                    <th className="p-2">Category</th>
                    <th className="p-2">Price</th>
                    <th className="p-2">Stock</th>
                    <th className="p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p, idx) => (
                    <tr key={p._id || p.id} className="border-t">
                      <td className="p-2 align-top">
                        {(page - 1) * limit + idx + 1}
                      </td>
                      <td className="p-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image || "/placeholder.png"}
                            alt={p.name}
                            className="w-16 h-12 object-cover rounded"
                          />
                          <div>
                            <div className="font-medium">{p.name}</div>
                            <div className="text-xs text-gray-500">
                              {p.description?.slice(0, 80)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-2">{p.category}</td>
                      <td className="p-2">₹ {p.price}</td>
                      <td className="p-2">{p.stock}</td>
                      <td className="p-2">
                        <div className="flex items-center gap-2">
                          {/* Edit button */}
                          <button
                            onClick={() => startEdit(p)}
                            className="p-2 border rounded text-sm text-indigo-600 hover:bg-indigo-50"
                            aria-label={`Edit ${p.name}`}
                            title="Edit"
                          >
                            <FaEdit />
                          </button>

                          {/* Delete button */}
                          <button
                            onClick={() => remove(p._id || p.id)}
                            className="p-2 border rounded text-sm text-rose-600 hover:bg-rose-50"
                            aria-label={`Delete ${p.name}`}
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* pagination */}
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-gray-600">
                Total products: {total}
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => goToPage(1)}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  First
                </button>
                <button
                  disabled={page === 1}
                  onClick={() => goToPage(page - 1)}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  Prev
                </button>
                <span className="px-3 py-1 border rounded bg-gray-100">
                  {page}
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => goToPage(page + 1)}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  Next
                </button>
                <button
                  disabled={page === totalPages}
                  onClick={() => goToPage(totalPages)}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  Last
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
