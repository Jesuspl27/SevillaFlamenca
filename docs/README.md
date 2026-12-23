# Sevilla Flamenca

Tienda online de moda flamenca (trajes, mantones y complementos). Proyecto final de Programação WEB, Licenciatura em Informática, 2.º ano, 2026/2027.

Está hecha con **React + Vite** (parte visual), **Node.js + Express** (API) y **SQLite** (base de datos, con SQL directo y sin ORM).

## Qué hace

**Requisitos obligatorios (RF1–RF10)**
- Registro e inicio de sesión.
- Dos tipos de usuario: comprador y vendedor.
- Páginas y acciones protegidas según el tipo de usuario.
- Perfil editable (nombre, teléfono y contraseña).
- El vendedor crea, edita y borra productos, con tallas y stock.
- Catálogo con búsqueda, filtro por categoría, orden y paginación.
- Página de detalle de cada producto.
- Carrito, que se guarda en el navegador.
- Compra simulada (no hay pago real): el servidor calcula el total y descuenta el stock.
- Historial de pedidos del comprador y pedidos recibidos del vendedor.

**Funcionalidades avanzadas (3)**
1. Reseñas y valoraciones con estrellas (solo puede opinar quien compró el producto).
2. Favoritos.
3. Estados del pedido: pendiente, enviada y entregada (los cambia el vendedor).

## Cómo ejecutarlo

Necesitas Node.js 20 o superior

Desconozco los motivos por los que ocurre esto, pero para poder ejecutarlo correctamente tienes que:

``` bash carpeta origen
npm install
```
``` bash carpeta server
npm install
```
``` bash carpeta client
npm install
```
``` bash carpeta origen
npm run dev
```

Después abre http://localhost:5173. La API funciona en http://localhost:3000.

La primera vez, la base de datos se crea sola y se llena con datos de ejemplo. Al hacer `npm install` también se crea el archivo `server/.env` a partir de `server/.env.example`.

Para borrar todos los datos y volver a empezar con los de ejemplo:

```bash
npm run seed:reset
```

## Variables de entorno (`server/.env`)

| Variable | Valor por defecto | Para qué sirve |
|---|---|---|
| `PORT` | `3000` | Puerto de la API |
| `DB_PATH` | `./data/flamenca.db` | Dónde se guarda la base de datos |
| `JWT_EXPIRES_IN` | `2h` | Duración de la sesión |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Dirección de la web que puede usar la API |
| `SHIPPING_ES_CENTS` | `590` | Envío a España, en céntimos |
| `SHIPPING_PT_CENTS` | `890` | Envío a Portugal, en céntimos |

## Usuarios de prueba

| Tipo | Email | Contraseña |
|---|---|---|
| Vendedor | `vendedor@sevillaflamenca.es` | `Vendedor123!` |
| Comprador | `comprador@sevillaflamenca.es` | `Comprador123!` |
| Comprador | `lola@sevillaflamenca.es` | `Comprador123!` |

## Carpetas principales

```
client/   la web (React)
  src/pages/       las páginas
  src/components/  piezas reutilizables
  src/context/     sesión, carrito y favoritos
  src/services/    llamadas a la API
server/   la API (Express)
  src/routes/        las URLs de la API
  src/controllers/   reciben la petición y responden
  src/services/      las reglas de la tienda
  src/repositories/  consultas SQL
  src/db/            esquema, conexión y datos de ejemplo
docs/     informe y notas
```

## API

Todas las rutas empiezan por `/api`.

| Método | Ruta | Quién puede | Qué hace |
|---|---|---|---|
| POST | `/auth/register` | cualquiera | Crea una cuenta de comprador |
| POST | `/auth/login` | cualquiera | Inicia sesión |
| GET | `/users/me` | con sesión | Ver mi perfil |
| PATCH | `/users/me` | con sesión | Editar nombre y teléfono |
| PATCH | `/users/me/password` | con sesión | Cambiar contraseña |
| GET | `/categories` | cualquiera | Lista de categorías |
| GET | `/products` | cualquiera | Catálogo (búsqueda, filtro, orden, página) |
| GET | `/products/:id` | cualquiera | Detalle de un producto |
| GET | `/products/mine` | vendedor | Mis productos |
| GET | `/products/mine/:id` | vendedor | Uno de mis productos (para editarlo) |
| POST | `/products` | vendedor | Crear producto |
| PUT | `/products/:id` | vendedor (suyo) | Editar producto |
| DELETE | `/products/:id` | vendedor (suyo) | Borrar producto |
| GET | `/products/:id/reviews` | cualquiera | Reseñas de un producto |
| GET | `/products/:id/review-eligibility` | con sesión | Saber si puedo opinar |
| POST | `/products/:id/reviews` | comprador que lo compró | Escribir reseña |
| DELETE | `/reviews/:id` | su autor | Borrar mi reseña |
| GET | `/favorites` | con sesión | Mis favoritos |
| PUT | `/favorites/:productId` | con sesión | Añadir a favoritos |
| DELETE | `/favorites/:productId` | con sesión | Quitar de favoritos |
| POST | `/cart/preview` | cualquiera | Precios y stock reales del carrito |
| POST | `/orders` | comprador | Hacer el pedido |
| GET | `/orders` | comprador | Mis pedidos |
| GET | `/orders/seller` | vendedor | Pedidos con mis productos |
| GET | `/orders/:id` | comprador o vendedor del pedido | Detalle de un pedido |
| PATCH | `/orders/:id/status` | vendedor | Cambiar el estado del pedido |

## Decisiones técnicas

- **Sesión con JWT** guardado en el navegador (`localStorage`)
- **Contraseñas con bcrypt**: nunca se guardan en claro.
- **zod** para validar los datos que llegan al servidor.
- **El servidor calcula los precios y el stock.** El carrito solo envía qué talla y cuántas unidades, para que nadie pueda manipular el precio desde el navegador.
- **La compra es una transacción**: si algún producto no tiene stock suficiente, no se guarda nada.
- **Solo hay un vendedor.** Quien se registra desde la web siempre es comprador; el vendedor lo crea el seed.
- **Si un producto ya tiene pedidos, no se borra de verdad**: se oculta, para no romper el historial.
- **Las imágenes** están en `client/public/images/` y la base de datos guarda solo su ruta. Si falta alguna, se muestra un fondo de lunares.