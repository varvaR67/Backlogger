// frontend/src/components/MediaCover.jsx
import { useState } from 'react';
import ImagePlaceholder from './ImagePlaceholder.jsx';

function MediaCoverInner({
  src,
  fallbackSrc = '',
  alt = '',
  type = 'media',
  className = 'w-full h-full object-cover',
  loading = 'lazy',
}) {
  const [currentSrc, setCurrentSrc] = useState(src || '');
  const [failed, setFailed] = useState(!src);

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
      onError={() => {
        if (fallbackSrc && currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
          return;
        }
        if (currentSrc.includes('library_600x900.jpg')) {
          setCurrentSrc(currentSrc.replace('library_600x900.jpg', 'header.jpg'));
          return;
        }
        setFailed(true);
      }}
      className={className}
    />
  );
}

export default function MediaCover(props) {
  return <MediaCoverInner key={props.src || 'empty'} {...props} />;
}