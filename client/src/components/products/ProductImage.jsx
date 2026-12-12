// Imagen con respaldo: si no hay ruta o el archivo no existe, se muestra el fondo de lunares
// en lugar de una imagen rota. Así la tienda se ve bien aunque falten fotos.
import { useState } from 'react';

export default function ProductImage({ src, alt, className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return <div role="img" aria-label={alt} className={`bg-lunares ${className}`} />;
  }

  return <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} className={className} />;
}
