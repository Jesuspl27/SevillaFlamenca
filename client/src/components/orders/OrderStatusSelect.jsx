// Control del vendedor para avanzar el estado de un pedido.
// Solo se ofrece el SIGUIENTE estado (pendiente -> enviada -> entregada), igual que valida el servidor.
import { useState } from 'react';
import * as orderService from '../../services/order.service.js';
import { ORDER_STATUS_LABELS } from '../../utils/constants.js';
import Button from '../ui/Button.jsx';

const NEXT_STATUS = { pendiente: 'enviada', enviada: 'entregada', entregada: null };

export default function OrderStatusSelect({ order, onUpdated }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const next = NEXT_STATUS[order.status];

  if (!next) {
    return <p className="text-sm font-bold text-green-800">Pedido entregado</p>;
  }

  const handleClick = async () => {
    setLoading(true);
    setError('');
    try {
      const updated = await orderService.updateStatus(order.id, next);
      onUpdated(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Button variant="secondary" loading={loading} onClick={handleClick} className="!py-1.5">
        Marcar como {ORDER_STATUS_LABELS[next].toLowerCase()}
      </Button>
      {error && (
        <p role="alert" className="mt-1 text-sm font-bold text-flamenco">
          {error}
        </p>
      )}
    </div>
  );
}
