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
  port: Number(process.env.PORT || process.env.SERVER_PORT || 3000),
  databaseUrl: requerida('DATABASE_URL'),
  databaseSsl: process.env.DATABASE_SSL !== 'false',
  jwtSecret: requerida('JWT_SECRET'),
  corsOrigin: process.env.CORS_ORIGIN || '*',
});
