// Capa HTTP de categorías. Sin lógica de negocio: solo lectura, así que llama
// directamente al repository (no hace falta un service).
import * as categoryRepository from '../repositories/category.repository.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  res.json({ categories: categoryRepository.findAll() });
});
