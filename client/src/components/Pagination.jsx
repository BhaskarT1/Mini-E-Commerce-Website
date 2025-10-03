import React from 'react';

export default function Pagination({ page, totalPages, onPage }) {
  if (totalPages <= 1) return null;

  const pagesToShow = 5;
  const half = Math.floor(pagesToShow / 2);
  let start = Math.max(1, page - half);
  let end = Math.min(totalPages, start + pagesToShow - 1);
  if (end - start < pagesToShow - 1) start = Math.max(1, end - pagesToShow + 1);

  const pageNumbers = [];
  for (let i = start; i <= end; i++) pageNumbers.push(i);

  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        onClick={() => onPage(1)}
        disabled={page === 1}
        className="px-3 py-1 rounded border disabled:opacity-50"
      >
        First
      </button>

      <button
        onClick={() => onPage(page - 1)}
        disabled={page === 1}
        className="px-3 py-1 rounded border disabled:opacity-50"
      >
        Prev
      </button>

      {pageNumbers.map((p) => (
        <button
          key={p}
          onClick={() => onPage(p)}
          className={`px-3 py-1 rounded border ${p === page ? 'bg-indigo-600 text-white' : ''}`}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => onPage(page + 1)}
        disabled={page === totalPages}
        className="px-3 py-1 rounded border disabled:opacity-50"
      >
        Next
      </button>

      <button
        onClick={() => onPage(totalPages)}
        disabled={page === totalPages}
        className="px-3 py-1 rounded border disabled:opacity-50"
      >
        Last
      </button>
    </div>
  );
}
