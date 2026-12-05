'use strict';
const authService = require('../services/authService');
const oauthService = require('../services/oauthService');
const v = require('../models/validadores');
const env = require('../config/env');
const responder = require('./responder');

const nombreCookie = (proveedor) => `oauth_state_${proveedor}`;
const opcionesCookie = { httpOnly: true, sameSite: 'lax', secure: env.produccion, path: '/api/auth' };

function leerCookie(req, nombre) {
  const par = (req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).find(([k]) => k === nombre);
  return par ? par[1] : null;
}

/** La cookie solo protege el viaje OAuth; la API usa Authorization: Bearer. */
function iniciarOAuth(proveedor) {
  return async (req, res, next) => {
    try {
      const { url, state } = await oauthService.iniciar(proveedor);
      res.cookie(nombreCookie(proveedor), state, { ...opcionesCookie, maxAge: 10 * 60 * 1000 });
      res.redirect(url);
    } catch (error) {
      next(error);
    }
  };
}

function callbackOAuth(proveedor) {
  return async (req, res, next) => {
    try {
      const cookie = leerCookie(req, nombreCookie(proveedor));
      res.clearCookie(nombreCookie(proveedor), opcionesCookie);
      res.redirect(await oauthService.completar(proveedor, req.query, cookie));
    } catch (error) {
      next(error);
    }
  };
}

module.exports = {
  registrar: responder((req) => authService.registrar(req.body), 201),
  verificar: responder((req) => authService.verificar(req.body)),
  reenviar: responder((req) => authService.reenviar(req.body)),
  login: responder((req) => authService.iniciarSesion(req.body)),
  perfil: responder((req) => authService.perfil(req.cuenta.id)),
  canjear: responder((req) => oauthService.canjear(req.body)),
  resultado: responder((req) => ({
    mensaje: 'Código de un solo uso recibido. Cámbielo en POST /api/auth/oauth/token antes de 5 minutos',
    codigo: v.codigoOAuth(req.query.codigo),
  })),
  iniciarOAuth,
  callbackOAuth,
};
