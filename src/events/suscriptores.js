'use strict';
const eventBus = require('./eventBus');
const cripto = require('../utils/cripto');
const codigos = require('../repositories/codigoRepository');
const correoService = require('../services/correoService');

async function enviarCodigo({ cuenta }) {
  const codigo = cripto.codigoNumerico();
  await codigos.guardarVerificacion(cuenta.id, cripto.hashCodigo(`${cuenta.id}:${codigo}`));
  await correoService.enviarVerificacion({
    correo: cuenta.correo,
    nombre: cuenta.nombre,
    codigo,
    minutos: codigos.MINUTOS_VERIFICACION,
  });
}

eventBus.suscribir('cuenta.registrada', enviarCodigo);
eventBus.suscribir('verificacion.solicitada', enviarCodigo);
