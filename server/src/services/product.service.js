// [ESQUELETO] server/src/services/product.service.js
// Logica de negocio de product.
// Listado con filtros; create/update/remove comprueban que product.seller_id === req.user.id (403).
// Sincroniza tallas (variants) en transaccion.
// remove: borrado logico (is_active=0) si hay order_items, real si no.
