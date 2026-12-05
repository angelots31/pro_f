'use strict';
const env = require('../config/env');
const AppError = require('../utils/AppError');
const cripto = require('../utils/cripto');
const v = require('../models/validadores');
const cuentas = require('../repositories/cuentaRepository');
const codigos = require('../repositories/codigoRepository');
const { crearEstrategia } = require('../strategies/strategyFactory');
const { sesion } = require('./authService');

async function iniciar(proveedor) {
  const estrategia = crearEstrategia(proveedor);
  const state = cripto.codigoLargo();
  const url = estrategia.urlAutorizacion(state);
  await codigos.guardarState(cripto.hashCodigo(state), proveedor);
  return { url, state };
}

/** Devuelve la dirección de la app con un código de un solo uso (nunca el JWT). */
async function completar(proveedor, { code, state, error }, stateNavegador) {
  if (typeof state !== 'string' || !stateNavegador || !cripto.iguales(state, stateNavegador)
      || !(await codigos.consumirState(cripto.hashCodigo(state), proveedor))) {
    throw new AppError(400, 'El parámetro state no es válido o venció. Inicie de nuevo');
  }
  if (error) throw new AppError(400, `El ingreso con ${proveedor} fue cancelado o rechazado`);
  if (typeof code !== 'string' || !code) throw new AppError(400, 'El proveedor no entregó el código de autorización');

  const cuenta = await crearEstrategia(proveedor).autenticar({ code });
  const codigo = cripto.codigoLargo();
  await codigos.guardarCodigoOAuth(cuenta.id, cripto.hashCodigo(codigo));

  const destino = new URL(env.appRedirectUrl);
  destino.searchParams.set('codigo', codigo);
  return destino.toString();
}

async function canjear(datos) {
  const codigo = v.codigoOAuth(v.cuerpo(datos).codigo);
  const cuentaId = await codigos.consumirCodigoOAuth(cripto.hashCodigo(codigo));
  const cuenta = cuentaId ? await cuentas.porId(cuentaId) : null;
  if (!cuenta) throw new AppError(401, 'Código inválido, usado o vencido');
  return sesion(cuenta);
}

module.exports = { iniciar, completar, canjear };
