// Etiqueta de color con el estado de un pedido.
import { ORDER_STATUS_LABELS } from '../../utils/constants.js';

const STYLES = {
  pendiente: 'bg-oro/30 text-tinta',
  enviada: 'bg-blue-100 text-blue-900',
  entregada: 'bg-green-100 text-green-800',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${STYLES[status] ?? 'bg-tinta/10 text-tinta'}`}>
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}
