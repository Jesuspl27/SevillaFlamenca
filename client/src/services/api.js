// [ESQUELETO] client/src/services/api.js
// Wrapper de fetch.
// - Base URL desde import.meta.env.VITE_API_URL (por defecto '/api').
// - Anade el header Authorization si hay token.
// - Parsea JSON; si !ok lanza un ApiError con status, code, message y details.
// - Si recibe 401 limpia la sesion.
