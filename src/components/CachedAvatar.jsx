import { useEffect, useState } from 'react';
import { cacheImage } from '../utils/cache.js';

export default function CachedAvatar({ src, fallbackChar, className, style }) {
  const [displaySrc, setDisplaySrc] = useState(src);

  useEffect(() => {
    if (src) {
      cacheImage(src).then(cached => {
        if (cached) setDisplaySrc(cached);
      });
    } else {
      setDisplaySrc(null);
    }
  }, [src]);

  const baseStyle = { 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    background: 'var(--accent)', 
    color: '#fff', 
    ...style 
  };

  if (!displaySrc) {
    return <div className={className} style={baseStyle}>{fallbackChar}</div>;
  }

  return <img src={displaySrc} alt="avatar" className={className} style={baseStyle} />;
}
//forDeploy