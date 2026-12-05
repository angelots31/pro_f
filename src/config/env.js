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

const port = Number(process.env.PORT || process.env.SERVER_PORT || 3001);
const publicUrl = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || `http://localhost:${port}`).replace(/\/+$/, '');
const expira = process.env.JWT_EXPIRES_IN || '1h';

module.exports = Object.freeze({
  port,
  publicUrl,
  produccion: publicUrl.startsWith('https://'),
  databaseUrl: requerida('DATABASE_URL'),
  databaseSsl: process.env.DATABASE_SSL !== 'false',
  jwtSecret: requerida('JWT_SECRET'),
  // Un número solo se interpreta como segundos.
  jwtExpiresIn: /^\d+$/.test(expira) ? Number(expira) : expira,
  corsOrigin: process.env.CORS_ORIGIN || '*',
  appRedirectUrl: process.env.APP_REDIRECT_URL || `${publicUrl}/api/auth/oauth/resultado`,
  google: Object.freeze({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  }),
  facebook: Object.freeze({
    clientId: process.env.FACEBOOK_CLIENT_ID,
    clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    version: process.env.FACEBOOK_API_VERSION || 'v23.0',
  }),
  emailjs: Object.freeze({
    serviceId: process.env.EMAILJS_SERVICE_ID,
    templateId: process.env.EMAILJS_TEMPLATE_ID,
    publicKey: process.env.EMAILJS_PUBLIC_KEY,
    privateKey: process.env.EMAILJS_PRIVATE_KEY,
  }),
});
