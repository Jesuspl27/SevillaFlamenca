// Lógica de negocio del carrito y los pedidos.
// Regla de oro: el cliente solo dice QUÉ quiere comprar (variantId + cantidad).
// Precios, stock, envío y totales los decide SIEMPRE el servidor.
import { config } from '../config/env.js';
import * as orderRepository from '../repositories/order.repository.js';
import * as variantRepository from '../repositories/variant.repository.js';
import { AppError, badRequest, conflict, forbidden, notFound } from '../utils/AppError.js';

// Cada estado solo puede avanzar al siguiente.
const NEXT_STATUS = { pendiente: 'enviada', enviada: 'entregada', entregada: null };

// ---------------------------------------------------------------- helpers
// Une líneas repetidas de la misma talla: [{v:1,q:1},{v:1,q:2}] -> Map { 1 => 3 }
function mergeItems(items) {
  const merged = new Map();
  for (const { variantId, quantity } of items) {
    merged.set(variantId, (merged.get(variantId) ?? 0) + quantity);
  }
  for (const quantity of merged.values()) {
    if (quantity > 99) throw badRequest('La cantidad máxima por talla es 99', undefined, 'CANTIDAD_EXCESIVA');
  }
  return merged;
}

function attachItems(orders, sellerId) {
  const items = orderRepository.findItemsByOrderIds(orders.map((o) => o.id), sellerId);
  return orders.map((order) => ({
    ...order,
    items: items.filter((i) => i.orderId === order.id).map(({ orderId, ...rest }) => rest),
  }));
}

// ---------------------------------------------------------------- carrito
// Devuelve precios y stock ACTUALES de cada línea para que el carrito no muestre datos viejos.
export function previewCart(items) {
  const lines = [];
  let subtotalCents = 0;

  for (const [variantId, quantity] of mergeItems(items)) {
    const v = variantRepository.findDetailById(variantId);

    if (!v) {
      lines.push({ variantId, quantity, available: false, problem: 'NO_EXISTE' });
      continue;
    }

    let problem = null;
    if (!v.isActive) problem = 'RETIRADO';
    else if (v.stock === 0) problem = 'SIN_STOCK';
    else if (v.stock < quantity) problem = 'STOCK_INSUFICIENTE';

    const line = {
      variantId,
      productId: v.productId,
      name: v.name,
      size: v.size,
      image: v.image,
      unitPriceCents: v.priceCents,
      quantity,
      stock: v.stock,
      available: problem === null,
      problem,
      lineTotalCents: v.priceCents * quantity,
    };
    if (line.available) subtotalCents += line.lineTotalCents;
    lines.push(line);
  }

  return { items: lines, subtotalCents, shippingByCountry: config.shippingCents };
}

// ---------------------------------------------------------------- checkout
export function createOrder(buyerId, { items, shipping }) {
  const merged = mergeItems(items);

  const orderId = orderRepository.inTransaction(() => {
    const lines = [];

    for (const [variantId, quantity] of merged) {
      const v = variantRepository.findDetailById(variantId);

      if (!v || !v.isActive) {
        throw new AppError(409, 'PRODUCTO_NO_DISPONIBLE', 'Un producto de tu carrito ya no está disponible', [
          { variantId },
        ]);
      }

      // Descuento atómico: si no queda stock suficiente, se lanza el error y la
      // transacción deshace también los descuentos de las líneas anteriores.
      if (!variantRepository.decrementStock(variantId, quantity)) {
        throw new AppError(
          409,
          'STOCK_INSUFICIENTE',
          `No queda stock suficiente de "${v.name}" (talla ${v.size})`,
          [{ variantId, requested: quantity, available: v.stock }],
        );
      }

      lines.push({
        productId: v.productId,
        variantId,
        name: v.name,
        size: v.size,
        unitPriceCents: v.priceCents, // precio ACTUAL leído de la BD, nunca del cliente
        quantity,
      });
    }

    const subtotalCents = lines.reduce((sum, l) => sum + l.unitPriceCents * l.quantity, 0);
    const shippingCents = config.shippingCents[shipping.country];

    const newOrderId = orderRepository.insertOrder({
      buyerId,
      shipping,
      subtotalCents,
      shippingCents,
      totalCents: subtotalCents + shippingCents,
    });
    for (const line of lines) orderRepository.insertItem(newOrderId, line);

    return newOrderId;
  });

  return getOrder({ id: buyerId, role: 'buyer' }, orderId);
}

// ---------------------------------------------------------------- consultas
export function listMine(buyerId) {
  return attachItems(orderRepository.findByBuyer(buyerId));
}

export function listForSeller(sellerId) {
  return attachItems(orderRepository.findForSeller(sellerId), sellerId);
}

// Autorización por recurso: el comprador solo ve SUS pedidos; el vendedor, los que
// incluyen productos suyos.
export function getOrder(actor, id) {
  const order = orderRepository.findById(id);
  if (!order) throw notFound('Pedido no encontrado');

  if (actor.role === 'buyer') {
    if (order.buyer.id !== actor.id) throw forbidden('Este pedido no es tuyo');
    return attachItems([order])[0];
  }

  if (actor.role === 'seller') {
    if (!orderRepository.sellerInvolved(id, actor.id)) {
      throw forbidden('Este pedido no incluye productos tuyos');
    }
    return attachItems([order], actor.id)[0];
  }

  throw forbidden();
}

// ---------------------------------------------------------------- estados
export function updateStatus(actor, id, status) {
  const order = orderRepository.findById(id);
  if (!order) throw notFound('Pedido no encontrado');
  if (!orderRepository.sellerInvolved(id, actor.id)) {
    throw forbidden('Este pedido no incluye productos tuyos');
  }

  if (NEXT_STATUS[order.status] !== status) {
    throw conflict(`No se puede pasar de "${order.status}" a "${status}"`, 'TRANSICION_INVALIDA');
  }

  orderRepository.updateStatus(id, status);
  return getOrder(actor, id);
}
