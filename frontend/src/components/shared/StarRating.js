import React from 'react';

export default function StarRating({ rating = 0, max = 5, size = 'md', interactive = false, onChange }) {
  const sizes = { sm: 'text-sm', md: 'text-lg', lg: 'text-2xl' };

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={`${sizes[size]} ${i < Math.round(rating) ? 'star-filled' : 'star-empty'} ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}`}
          onClick={() => interactive && onChange && onChange(i + 1)}
        >
          ★
        </span>
      ))}
      {rating > 0 && <span className="ml-1 text-sm text-gray-500 font-medium">{Number(rating).toFixed(1)}</span>}
    </div>
  );
}
