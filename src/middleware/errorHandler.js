'use strict';
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const SIN_CONEXION = new Set(['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'CONNECT_TIMEOUT', 'CONNECTION_CLOSED', 'CONNECTION_ENDED', 'ECONNRESET']);

function traducir(error, metodo) {
  if (error instanceof AppError) return error;
  if (error.type === 'entity.parse.failed') return new AppError(400, 'El cuerpo de la petición no es un JSON válido');
  if (error.type === 'entity.too.large') return new AppError(400, 'El cuerpo de la petición es demasiado grande');
  if (error.code === '23505') return new AppError(409, 'El registro ya existe');
  if (error.code === '23503') {
    return metodo === 'DELETE'
      ? new AppError(409, 'No se puede eliminar: tiene datos relacionados')
      : new AppError(400, 'La referencia indicada no existe');
  }
  if (['22001', '22003', '22007', '22008', '22021', '22P02', '23502', '23514'].includes(error.code)) {
    return new AppError(400, 'Datos inválidos');
  }
  if (SIN_CONEXION.has(error.code)) return new AppError(503, 'La base de datos no responde, intente de nuevo');
  return new AppError(500, 'Error interno del servidor');
}

function rutaNoEncontrada(req, res, next) {
  next(new AppError(404, 'Ruta no encontrada'));
}

// Express reconoce un manejador de errores por sus cuatro parámetros.
function manejadorErrores(error, req, res, next) {
  const traducido = traducir(error, req.method);
  if (traducido.status >= 500) logger.error(`${req.method} ${req.path}`, error);
  if (res.headersSent) return next(error);
  return res.status(traducido.status).json({ error: traducido.message, detalles: traducido.detalles });
}

module.exports = { rutaNoEncontrada, manejadorErrores };
