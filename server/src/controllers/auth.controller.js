// Capa HTTP de autenticación: lee la petición, llama al service y responde.
// No contiene lógica de negocio ni SQL.
import * as authService from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  res.status(201).json(result); // { user, token }
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  res.status(200).json(result); // { user, token }
});
