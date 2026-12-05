'use strict';
const AppError = require('../utils/AppError');

const invalido = (campo, mensaje) => new AppError(400, 'Datos inválidos', [{ campo, mensaje }]);

function cuerpo(datos) {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    throw invalido('body', 'Envíe un objeto JSON');
  }
  return datos;
}

/** El correo se guarda sin espacios y en minúsculas. */
function correo(valor) {
  const limpio = typeof valor === 'string' ? valor.trim().toLowerCase() : '';
  if (limpio.length > 254 || !/^[^\s@<>(),;:"]+@[^\s@.<>(),;:"]+(\.[^\s@.<>(),;:"]+)+$/.test(limpio)) {
    throw invalido('correo', 'Formato de correo inválido');
  }
  return limpio;
}

function password(valor) {
  if (typeof valor !== 'string' || valor.length < 8 || valor.length > 128
      || !/\p{Ll}/u.test(valor) || !/\p{Lu}/u.test(valor) || !/\d/.test(valor)) {
    throw invalido('password', 'Entre 8 y 128 caracteres, con mayúscula, minúscula y número');
  }
  return valor;
}

function nombre(valor) {
  const limpio = typeof valor === 'string' ? valor.trim().normalize('NFC') : '';
  if (!limpio) throw invalido('nombre', 'Es obligatorio');
  if (/[\u0000-\u001f\u007f]/.test(limpio) || [...limpio].length > 100) {
    throw invalido('nombre', 'Máximo 100 caracteres y sin saltos de línea');
  }
  return limpio;
}

function codigoVerificacion(valor) {
  if (typeof valor !== 'string' || !/^\d{6}$/.test(valor.trim())) {
    throw invalido('codigo', 'Son 6 dígitos, enviados como texto');
  }
  return valor.trim();
}

function codigoOAuth(valor) {
  if (typeof valor !== 'string' || !/^[a-f0-9]{64}$/.test(valor)) {
    throw invalido('codigo', 'Código con formato inválido');
  }
  return valor;
}

function validarTodo(asignaciones) {
  const detalles = [];
  for (const asignar of asignaciones) {
    try {
      asignar();
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
      detalles.push(...error.detalles);
    }
  }
  if (detalles.length) throw new AppError(400, 'Datos inválidos', detalles);
}

module.exports = { invalido, cuerpo, correo, password, nombre, codigoVerificacion, codigoOAuth, validarTodo };
