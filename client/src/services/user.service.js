// Llamadas a la API del perfil del usuario autenticado.
import { api } from './api.js';

export const getMe = () => api.get('/users/me').then((r) => r.user);
export const updateMe = (data) => api.patch('/users/me', data).then((r) => r.user);
export const changePassword = (data) => api.patch('/users/me/password', data);
