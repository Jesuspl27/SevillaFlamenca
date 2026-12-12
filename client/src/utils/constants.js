// Constantes compartidas por toda la interfaz.

export const ROLES = { BUYER: 'buyer', SELLER: 'seller' };

export const ORDER_STATUS_LABELS = {
  pendiente: 'Pendiente',
  enviada: 'Enviada',
  entregada: 'Entregada',
};

export const COUNTRIES = [
  { code: 'ES', label: 'España' },
  { code: 'PT', label: 'Portugal' },
];

// Opciones del selector de orden del catálogo (el valor coincide con el de la API).
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Más recientes' },
  { value: 'oldest', label: 'Más antiguos' },
  { value: 'price_asc', label: 'Precio: de menor a mayor' },
  { value: 'price_desc', label: 'Precio: de mayor a menor' },
];

// Tallas habituales de los trajes. Los complementos usan "Única".
export const SIZES = ['34', '36', '38', '40', '42', '44', '46', '48', '50', '52', 'Única'];

export const MAX_ITEM_QUANTITY = 99;
