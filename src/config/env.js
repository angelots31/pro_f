'use strict';
const fs = require('node:fs');
const path = require('node:path');

const archivo = path.join(__dirname, '..', '..', '.env');
if (fs.existsSync(archivo)) process.loadEnvFile(archivo);

function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}`);
  return valor;
}

module.exports = Object.freeze({
  port: Number(process.env.PORT || process.env.SERVER_PORT || 3002),
  jwtSecret: requerida('JWT_SECRET'),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  gestionUrl: requerida('GESTION_URL').replace(/\/+$/, ''),
  gestionTimeoutMs: Number(process.env.GESTION_TIMEOUT_MS) || 75000,
});
