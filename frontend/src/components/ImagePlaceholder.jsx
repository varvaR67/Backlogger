import React from 'react';

/**
 * ImagePlaceholder - Local replacement for via.placeholder.com
 * Renders an inline SVG placeholder or styled box with an icon and optional text label.
 */
export default function ImagePlaceholder({
  width = 300,
  height = 400,
  text = '',
  type = 'media', // 'media' | 'game' | 'movie' | 'avatar'
  className = '',
}) {
  const w = typeof width === 'number' ? `${width}px` : width;
  const h = typeof height === 'number' ? `${height}px` : height;

  const renderIcon = () => {
    if (type === 'game') {
      return (
        <svg
          className="w-10 h-10 text-gray-500 mb-2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <rect x="2" y="6" width="20" height="12" rx="6" />
          <path d="M6 12h4m-2-2v4m7-2h.01m3 0h.01" />
        </svg>
      );
    }

    if (type === 'movie') {
      return (
        <svg
          className="w-10 h-10 text-gray-500 mb-2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M7 4v16m10-16v16M2 8h5m10 0h5M2 16h5m10 0h5M2 12h20" />
        </svg>
      );
    }

    if (type === 'avatar') {
      return (
        <svg
          className="w-8 h-8 text-gray-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    }

    // Default media placeholder icon
    return (
      <svg
        className="w-10 h-10 text-gray-500 mb-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    );
  };

  return (
    <div
      style={{ width: w, height: h }}
      className={`flex flex-col items-center justify-center bg-gray-800/80 border border-gray-700/60 rounded-lg text-gray-400 select-none overflow-hidden p-3 text-center ${className}`}
      role="img"
      aria-label={text || 'Image placeholder'}
    >
      {renderIcon()}
      {text ? (
        <span className="text-xs text-gray-400 font-medium line-clamp-2 px-1">
          {text}
        </span>
      ) : (
        <span className="text-xs text-gray-500">No Image</span>
      )}
    </div>
  );
}

