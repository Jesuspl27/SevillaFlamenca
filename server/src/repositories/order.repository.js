// Acceso a datos de pedidos y líneas de pedido. Único sitio con SQL de orders / order_items.
import db from '../db/connection.js';

const SELECT_ORDER = `
  SELECT o.id, o.status, o.created_at AS createdAt,
         o.buyer_id AS buyerId, u.name AS buyerName, u.email AS buyerEmail,
         o.shipping_name AS shippingName, o.shipping_address AS shippingAddress,
         o.shipping_city AS shippingCity, o.shipping_postal_code AS shippingPostalCode,
         o.shipping_country AS shippingCountry, o.shipping_phone AS shippingPhone,
         o.subtotal_cents AS subtotalCents, o.shipping_cents AS shippingCents,
         o.total_cents AS totalCents
  FROM orders o
  JOIN users u ON u.id = o.buyer_id`;

function toOrder(row) {
  if (!row) return undefined;
  return {
    id: row.id,
    status: row.status,
    createdAt: row.createdAt,
    buyer: { id: row.buyerId, name: row.buyerName, email: row.buyerEmail },
    shipping: {
      name: row.shippingName,
      address: row.shippingAddress,
      city: row.shippingCity,
      postalCode: row.shippingPostalCode,
      country: row.shippingCountry,
      phone: row.shippingPhone,
    },
    subtotalCents: row.subtotalCents,
    shippingCents: row.shippingCents,
    totalCents: row.totalCents,
  };
}

export function insertOrder(o) {
  const result = db
    .prepare(
      `INSERT INTO orders (buyer_id, shipping_name, shipping_address, shipping_city,
         shipping_postal_code, shipping_country, shipping_phone,
         subtotal_cents, shipping_cents, total_cents)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      o.buyerId, o.shipping.name, o.shipping.address, o.shipping.city,
      o.shipping.postalCode, o.shipping.country, o.shipping.phone ?? null,
      o.subtotalCents, o.shippingCents, o.totalCents,
    );
  return Number(result.lastInsertRowid);
}

export function insertItem(orderId, item) {
  db.prepare(
    `INSERT INTO order_items (order_id, product_id, variant_id, product_name, size, unit_price_cents, quantity)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(orderId, item.productId, item.variantId, item.name, item.size, item.unitPriceCents, item.quantity);
}

export function findById(id) {
  return toOrder(db.prepare(`${SELECT_ORDER} WHERE o.id = ?`).get(id));
}

export function findByBuyer(buyerId) {
  return db
    .prepare(`${SELECT_ORDER} WHERE o.buyer_id = ? ORDER BY o.created_at DESC, o.id DESC`)
    .all(buyerId)
    .map(toOrder);
}

// Pedidos que contienen al menos un producto de este vendedor.
export function findForSeller(sellerId) {
  return db
    .prepare(
      `${SELECT_ORDER}
       WHERE o.id IN (
         SELECT oi.order_id FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE p.seller_id = ?
       )
       ORDER BY o.created_at DESC, o.id DESC`,
    )
    .all(sellerId)
    .map(toOrder);
}

// Líneas de varios pedidos a la vez. Si se indica sellerId, solo las de sus productos.
export function findItemsByOrderIds(orderIds, sellerId) {
  if (orderIds.length === 0) return [];
  const placeholders = orderIds.map(() => '?').join(', ');
  const params = [...orderIds];
  let sellerFilter = '';
  if (sellerId !== undefined) {
    sellerFilter = 'AND p.seller_id = ?';
    params.push(sellerId);
  }
  return db
    .prepare(
      `SELECT oi.id, oi.order_id AS orderId, oi.product_id AS productId, oi.variant_id AS variantId,
              oi.product_name AS name, oi.size, oi.unit_price_cents AS unitPriceCents,
              oi.quantity, p.image
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id IN (${placeholders}) ${sellerFilter}
       ORDER BY oi.id`,
    )
    .all(...params);
}

// ¿Tiene este pedido algún producto de este vendedor?
export function sellerInvolved(orderId, sellerId) {
  return Boolean(
    db
      .prepare(
        `SELECT 1 FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = ? AND p.seller_id = ? LIMIT 1`,
      )
      .get(orderId, sellerId),
  );
}

export function updateStatus(id, status) {
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
}

// Ejecuta varias operaciones como una sola: o se aplican todas o no se aplica ninguna.
// Si la función lanza un error, better-sqlite3 deshace TODO (ROLLBACK) y relanza el error.
export function inTransaction(fn) {
  return db.transaction(fn)();
}
