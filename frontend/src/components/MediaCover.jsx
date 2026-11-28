// frontend/src/components/MediaCover.jsx
import { useState, useCallback, memo } from 'react';
import ImagePlaceholder from './ImagePlaceholder.jsx';

const MediaCoverInner = memo(function MediaCoverInner({
  src,
  fallbackSrc = '',
  alt = '',
  type = 'media',
  className = 'w-full h-full object-cover',
  loading = 'lazy',
}) {
  const [currentSrc, setCurrentSrc] = useState(src || '');
  const [failed, setFailed] = useState(!src);

  const handleError = useCallback(() => {
    setCurrentSrc((prev) => {
      if (fallbackSrc && prev !== fallbackSrc) {
        return fallbackSrc;
      }
      if (prev.includes('library_600x900.jpg')) {
        return prev.replace('library_600x900.jpg', 'header.jpg');
      }
      setFailed(true);
      return prev;
    });
  }, [fallbackSrc]);

  if (failed || !currentSrc) {
    return (
      <ImagePlaceholder
        width="100%"
        height="100%"
        text={alt}
        type={type}
        className="w-full h-full rounded-none border-0"
      />
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={false}
      onError={handleError}
      className={className}
    />
  );
});

const MediaCover = memo(function MediaCover(props) {
  return <MediaCoverInner key={props.src || 'empty'} {...props} />;
});

export default MediaCover;