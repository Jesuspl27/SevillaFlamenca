// Estado de sesión compartido por toda la app: quién es el usuario y su token.
// Justificación (README): la sesión la necesitan Header, rutas protegidas y muchas páginas,
// por eso va en Context y no en el estado local de un componente.
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/auth.service.js';
import { setUnauthorizedHandler, tokenStore } from '../services/api.js';
import * as userService from '../services/user.service.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Si hay token guardado hay que comprobarlo antes de decidir si el usuario está dentro.
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()));

  // Al cargar la página: restaurar la sesión con el token guardado.
  useEffect(() => {
    if (!tokenStore.get()) return;
    userService
      .getMe()
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  // Si la API responde 401 con un token guardado, la sesión ha caducado: cerrarla.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenStore.clear();
      setUser(null);
    });
  }, []);

  const login = useCallback(async (credentials) => {
    const { user: loggedUser, token } = await authService.login(credentials);
    tokenStore.set(token);
    setUser(loggedUser);
    return loggedUser;
  }, []);

  const register = useCallback(async (data) => {
    const { user: newUser, token } = await authService.register(data);
    tokenStore.set(token);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateUser: setUser }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
