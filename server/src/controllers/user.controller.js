// Capa HTTP del perfil. El id del usuario sale SIEMPRE del token (req.user),
// nunca de la URL ni del body: así nadie puede tocar el perfil de otro.
import * as userService from '../services/user.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: userService.getProfile(req.user.id) });
});

export const updateMe = asyncHandler(async (req, res) => {
  res.json({ user: userService.updateProfile(req.user.id, req.body) });
});

export const changePassword = asyncHandler(async (req, res) => {
  await userService.changePassword(req.user.id, req.body);
  res.status(204).end();
});
