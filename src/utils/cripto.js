'use strict';
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const env = require('../config/env');

const scrypt = promisify(crypto.scrypt);

async function crearHashPassword(password) {
  const sal = crypto.randomBytes(16);
  const clave = await scrypt(password, sal, 64);
  return `scrypt:${sal.toString('hex')}:${clave.toString('hex')}`;
}

function iguales(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

async function verificarPassword(password, guardado) {
  const [, sal, clave] = guardado.split(':');
  const calculada = await scrypt(password, Buffer.from(sal, 'hex'), 64);
  return iguales(calculada.toString('hex'), clave);
}

/** HMAC con el secreto del servidor: los códigos nunca se guardan en claro. */
const hashCodigo = (valor) => crypto.createHmac('sha256', env.jwtSecret).update(valor).digest('hex');
const codigoNumerico = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
const codigoLargo = () => crypto.randomBytes(32).toString('hex');

module.exports = { crearHashPassword, verificarPassword, hashCodigo, codigoNumerico, codigoLargo, iguales };
