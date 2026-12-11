// La API trabaja en céntimos (enteros). Aquí se convierten a texto para mostrarlos: 18900 -> "189,00 €".
const formatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

export function formatPrice(cents) {
  return formatter.format((cents ?? 0) / 100);
}

// "2026-11-02 10:15:00" (UTC, como lo guarda SQLite) -> "2 nov 2026"
export function formatDate(sqliteDate) {
  if (!sqliteDate) return '';
  const date = new Date(sqliteDate.replace(' ', 'T') + 'Z');
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}
