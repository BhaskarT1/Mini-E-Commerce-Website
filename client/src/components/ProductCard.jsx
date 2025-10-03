import React from "react";
import { useSelector } from "react-redux";

export default function ProductCard({ product, onAdd }) {
  // get current user role from redux (adjust selector path to your auth slice)
  const user = useSelector((state) => state.auth?.user);
  const isAdmin = user?.role === "admin";

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden flex flex-col">
      <div className="h-44 w-full bg-gray-100 flex items-center justify-center overflow-hidden">
        <img
          src={product.image || "/placeholder.png"}
          alt={product.name}
          className="object-contain w-full h-full"
        />
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-gray-800 line-clamp-2">
            {product.name}
          </h3>
          <div className="text-sm font-bold text-indigo-600">
            ₹ {product.price}
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-2 flex-1 line-clamp-3">
          {product.description || "No description"}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <div className="text-xs text-gray-600">
            Stock: {product.stock ?? 0}
          </div>

          {/* show add-to-cart only for non-admin users */}
          {!isAdmin ? (
            <button
              onClick={() => onAdd(product._id)}
              className="px-3 py-1 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
            >
              Add to cart
            </button>
          ) : (
            <span className="text-xs text-gray-400 italic">Admin view</span>
          )}
        </div>
      </div>
    </div>
  );
}
