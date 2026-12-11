// ÚNICO sitio con fetch de toda la aplicación. Los componentes nunca llaman a fetch directamente:
// usan los servicios (auth.service.js, product.service.js...) que se apoyan en este módulo.

const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'sf_token';

// localStorage puede fallar (modo privado, cuota...), por eso todo va en try/catch.
export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* sin almacenamiento: la sesión durará solo hasta recargar */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* nada que hacer */
    }
  },
};

// Error de la API con el mismo formato que devuelve el servidor.
export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// El AuthContext registra aquí qué hacer cuando el servidor dice que el token ya no vale.
let onUnauthorized = null;
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

function buildUrl(path, params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== '') query.set(key, value);
  }
  const queryString = query.toString();
  return `${BASE_URL}${path}${queryString ? `?${queryString}` : ''}`;
}

async function request(path, { method = 'GET', body, params } = {}) {
  const token = tokenStore.get();
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'SIN_CONEXION', 'No se pudo conectar con el servidor. Inténtalo de nuevo.');
  }

  if (response.status === 204) return null;

  let data = null;
  try {
    data = await response.json();
  } catch {
    /* respuesta sin JSON */
  }

  if (!response.ok) {
    const error = data?.error;
    // Sesión caducada o token inválido: se cierra la sesión local.
    // (Un 401 de login con credenciales malas NO entra aquí porque no se envía token.)
    if (response.status === 401 && token && onUnauthorized) onUnauthorized();
    throw new ApiError(
      response.status,
      error?.code ?? 'ERROR',
      error?.message ?? 'Ha ocurrido un error inesperado',
      error?.details,
    );
  }

  return data;
}

export const api = {
  get: (path, params) => request(path, { params }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
