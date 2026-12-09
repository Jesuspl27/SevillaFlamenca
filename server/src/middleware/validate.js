// Valida body, query y params con esquemas zod.
//   validate({ body: registerSchema })
//   validate({ params: idParam, query: listQuery })
// Si todo es correcto, sustituye req.body/query/params por los datos YA limpios
// (recortados, convertidos a número, etc.). Si no, responde 400 con los detalles.
import { badRequest } from '../utils/AppError.js';

export const validate = (schemas) => (req, res, next) => {
  const details = [];

  for (const part of ['params', 'query', 'body']) {
    if (!schemas[part]) continue;
    const result = schemas[part].safeParse(req[part]);
    if (result.success) {
      req[part] = result.data;
    } else {
      for (const issue of result.error.issues) {
        details.push({ in: part, field: issue.path.join('.'), message: issue.message });
      }
    }
  }

  if (details.length > 0) {
    return next(badRequest('Datos no válidos', details, 'VALIDACION'));
  }
  return next();
};
