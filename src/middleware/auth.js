'use strict';
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');

/** Cada servicio protegido verifica el token por sí mismo. */
function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return next(new AppError(401, 'Debe enviar el encabezado Authorization: Bearer <token>'));
  }
  try {
    const datos = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    if (!datos.exp || !datos.sub) return next(new AppError(401, 'Token inválido'));
    req.cuenta = { id: Number(datos.sub), correo: datos.correo };
    req.token = token;
    return next();
  } catch {
    return next(new AppError(401, 'Token inválido o expirado'));
  }
}

module.exports = autenticar;
