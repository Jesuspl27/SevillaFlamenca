// Hook para cargar datos de la API gestionando los tres estados que pide el enunciado:
// cargando, error y datos. Uso:
//   const { data, loading, error, reload } = useFetch(() => productService.getById(id), [id]);
import { useCallback, useEffect, useState } from 'react';

export function useFetch(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false; // evita actualizar el estado si el componente ya no existe o cambió el id
    setState((previous) => ({ ...previous, loading: true, error: null }));

    fetcher()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ data: null, loading: false, error });
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  // Vuelve a pedir los datos (botón "Reintentar" o tras modificar algo).
  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, reload };
}
