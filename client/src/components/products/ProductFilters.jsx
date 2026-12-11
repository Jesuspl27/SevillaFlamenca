// Filtros del catálogo: búsqueda de texto, categoría y orden.
// Los valores vienen de la URL (props `values`) y los cambios se comunican con `onChange`.
// El texto de búsqueda espera 400 ms desde la última tecla para no llamar a la API en cada pulsación.
import { useEffect, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce.js';
import { SORT_OPTIONS } from '../../utils/constants.js';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';

export default function ProductFilters({ categories, values, onChange }) {
  const [searchText, setSearchText] = useState(values.search);
  const debouncedSearch = useDebounce(searchText, 400);

  // Si la URL cambia desde fuera (buscador de la cabecera, "limpiar filtros"), se refleja en el campo.
  useEffect(() => {
    setSearchText(values.search);
  }, [values.search]);

  // Cuando el usuario deja de escribir, se actualiza la URL (y con ella la búsqueda).
  useEffect(() => {
    if (debouncedSearch.trim() !== values.search) onChange({ search: debouncedSearch.trim() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const hasFilters = values.search || values.category || values.sort !== 'newest';

  return (
    <form
      role="search"
      aria-label="Filtros del catálogo"
      onSubmit={(e) => {
        e.preventDefault();
        onChange({ search: searchText.trim() });
      }}
      className="grid gap-4 rounded-lg border-2 border-oro/40 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
    >
      <Input label="Buscar" type="search" placeholder="Traje, mantón, flor..." value={searchText} onChange={(e) => setSearchText(e.target.value)} />
      <Select label="Categoría" value={values.category} onChange={(e) => onChange({ category: e.target.value })}>
        <option value="">Todas las categorías</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name} ({category.productCount})
          </option>
        ))}
      </Select>
      <Select label="Ordenar por" value={values.sort} onChange={(e) => onChange({ sort: e.target.value })}>
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
      <div>
        {hasFilters && (
          <Button variant="ghost" onClick={() => onChange({ search: '', category: '', sort: 'newest' })}>
            Quitar filtros
          </Button>
        )}
      </div>
    </form>
  );
}
