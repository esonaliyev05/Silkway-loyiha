import { useState } from 'react';
import { FiImage } from 'react-icons/fi';
import { imageUrl } from '../lib/imageUrl';

/** Rasm yo'q yoki ochilmasa, o'rniga shu o'lchamdagi belgi chiqadi */
const SafeImage = ({ src, alt = '', className = '', ...props }) => {
  const url = imageUrl(src);
  const [failed, setFailed] = useState(null);
  if (!url || failed === url) {
    return (
      <span role="img" aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={`flex items-center justify-center bg-slate-100 text-slate-300 ${className}`}>
        <FiImage className="w-1/3 h-1/3 max-w-10 max-h-10" />
      </span>
    );
  }
  return <img src={url} alt={alt} loading="lazy" onError={() => setFailed(url)} className={className} {...props} />;
};

export default SafeImage;
