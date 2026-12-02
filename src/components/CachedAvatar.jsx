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

  if (!displaySrc) {
    return (
      <div 
        className={className} 
        style={{ ...style, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {fallbackChar}
      </div>
    );
  }

  return <img src={displaySrc} alt="avatar" className={className} style={style} />;
}
//fordeploy