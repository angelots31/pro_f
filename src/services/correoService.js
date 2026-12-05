'use strict';
const paquete = require('@emailjs/nodejs');
const env = require('../config/env');

const emailjs = paquete.default || paquete;

/** El correo se envía siempre desde el backend; las claves vienen del entorno. */
async function enviarVerificacion({ correo, nombre, codigo, minutos }) {
  const { serviceId, templateId, publicKey, privateKey } = env.emailjs;
  if (!serviceId || !templateId || !publicKey || !privateKey) {
    throw new Error('EmailJS no está configurado');
  }
  let temporizador;
  const limite = new Promise((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error('EmailJS no respondió a tiempo')), 15000);
  });
  try {
    await Promise.race([
      emailjs.send(serviceId, templateId, { to_email: correo, nombre, codigo, minutos }, { publicKey, privateKey }),
      limite,
    ]);
  } finally {
    clearTimeout(temporizador);
  }
}

module.exports = { enviarVerificacion };
