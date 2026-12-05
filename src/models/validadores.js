'use strict';
const AppError = require('../utils/AppError');

const MAX_ENTERO = 2147483647;

function invalido(campo, mensaje) {
  return new AppError(400, 'Datos inválidos', [{ campo, mensaje }]);
}

function texto(valor, campo, maximo) {
  if (typeof valor !== 'string' || !valor.trim()) throw invalido(campo, 'Es obligatorio y debe ser texto');
  const limpio = valor.trim().normalize('NFC');
  if (/[\u0000-\u001f\u007f]/.test(limpio)) throw invalido(campo, 'Contiene caracteres no permitidos');
  if ([...limpio].length > maximo) throw invalido(campo, `Máximo ${maximo} caracteres`);
  return limpio;
}

function id(valor, campo = 'id') {
  const numero = typeof valor === 'string' && /^\d+$/.test(valor) ? Number(valor) : valor;
  if (!Number.isInteger(numero) || numero <= 0 || numero > MAX_ENTERO) {
    throw invalido(campo, 'Debe ser un entero positivo');
  }
  return numero;
}

function hoyColombia() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
}

function fechaNacimiento(valor, campo = 'fechaNacimiento') {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    throw invalido(campo, 'Use el formato AAAA-MM-DD');
  }
  const [anio, mes, dia] = valor.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  if (fecha.getUTCFullYear() !== anio || fecha.getUTCMonth() !== mes - 1 || fecha.getUTCDate() !== dia) {
    throw invalido(campo, 'La fecha no existe');
  }
  if (anio < 1900) throw invalido(campo, 'La fecha debe ser posterior a 1900');
  if (valor > hoyColombia()) throw invalido(campo, 'La fecha no puede ser futura');
  return valor;
}

/** Ejecuta todos los setters y reúne los errores de todos los campos. */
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

function cuerpo(datos) {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new AppError(400, 'Datos inválidos', [{ campo: 'body', mensaje: 'Envíe un objeto JSON' }]);
  }
  return datos;
}

module.exports = { invalido, texto, id, fechaNacimiento, hoyColombia, validarTodo, cuerpo };
