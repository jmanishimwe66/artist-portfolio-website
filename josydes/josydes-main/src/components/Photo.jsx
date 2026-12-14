import { useState } from 'react';

/* A picture that fills its frame. `focus` picks the part that stays visible. */
export default function Photo({ src, alt, focus = '50% 50%' }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <div className="img-fallback" role="img" aria-label={alt} />;
  return (
    <img src={src} alt={alt} loading="lazy" onError={() => setOk(false)}
      style={{ objectPosition: focus }} />
  );
}
