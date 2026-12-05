'use strict';
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const cripto = require('../utils/cripto');
const v = require('../models/validadores');
const eventBus = require('../events/eventBus');
const cuentas = require('../repositories/cuentaRepository');
const codigos = require('../repositories/codigoRepository');
const { crearEstrategia } = require('../strategies/strategyFactory');
require('../events/suscriptores');

const firmarToken = (cuenta) =>
  jwt.sign({ correo: cuenta.correo }, env.jwtSecret, {
    algorithm: 'HS256',
    subject: String(cuenta.id),
    expiresIn: env.jwtExpiresIn,
  });

const sesion = (cuenta) => ({ token: firmarToken(cuenta), tipo: 'Bearer', expiraEn: env.jwtExpiresIn });

async function registrar(datos) {
  const entrada = v.cuerpo(datos);
  const limpio = {};
  v.validarTodo([
    () => { limpio.correo = v.correo(entrada.correo); },
    () => { limpio.password = v.password(entrada.password); },
    () => { limpio.nombre = v.nombre(entrada.nombre); },
  ]);
  if (await cuentas.porCorreo(limpio.correo)) throw new AppError(409, 'El correo ya está registrado');

  const cuenta = await cuentas.crear({
    correo: limpio.correo,
    nombre: limpio.nombre,
    passwordHash: await cripto.crearHashPassword(limpio.password),
  });
  const correoEnviado = await eventBus.publicar('cuenta.registrada', { cuenta });
  return {
    mensaje: correoEnviado
      ? 'Cuenta creada. Revise su correo para verificarla'
      : 'Cuenta creada, pero no se pudo enviar el correo. Pida el reenvío de la verificación',
    correoEnviado,
    cuenta,
  };
}

async function verificar(datos) {
  const entrada = v.cuerpo(datos);
  const limpio = {};
  v.validarTodo([
    () => { limpio.correo = v.correo(entrada.correo); },
    () => { limpio.codigo = v.codigoVerificacion(entrada.codigo); },
  ]);
  const rechazo = new AppError(400, 'Código inválido, usado, vencido o sin intentos. Puede pedir uno nuevo');

  const cuenta = await cuentas.porCorreo(limpio.correo);
  if (!cuenta || cuenta.verificada) throw rechazo;
  const registro = await codigos.registrarIntento(cuenta.id);
  if (!registro || !cripto.iguales(registro.codigo_hash, cripto.hashCodigo(`${cuenta.id}:${limpio.codigo}`))) {
    throw rechazo;
  }
  if (!(await codigos.consumirVerificacion(registro.id, cuenta.id))) throw rechazo;
  return { mensaje: 'Cuenta verificada. Ya puede iniciar sesión' };
}

async function reenviar(datos) {
  const correo = v.correo(v.cuerpo(datos).correo);
  const cuenta = await cuentas.porCorreo(correo);
  if (cuenta && !cuenta.verificada) {
    const enviado = await eventBus.publicar('verificacion.solicitada', { cuenta });
    if (!enviado) throw new AppError(502, 'No se pudo enviar el correo. Intente de nuevo en unos minutos');
  }
  // Respuesta igual exista o no la cuenta.
  return { mensaje: 'Si la cuenta existe y está pendiente, se envió un código nuevo' };
}

async function iniciarSesion(datos) {
  const entrada = v.cuerpo(datos);
  const limpio = {};
  v.validarTodo([
    () => { limpio.correo = v.correo(entrada.correo); },
    () => {
      if (typeof entrada.password !== 'string' || !entrada.password || entrada.password.length > 128) {
        throw v.invalido('password', 'Es obligatoria');
      }
      limpio.password = entrada.password;
    },
  ]);
  return sesion(await crearEstrategia('correo').autenticar(limpio));
}

async function perfil(cuentaId) {
  const cuenta = await cuentas.porId(cuentaId);
  if (!cuenta) throw new AppError(401, 'La cuenta ya no existe');
  return { ...cuenta.toJSON(), proveedores: await cuentas.proveedoresDe(cuenta.id) };
}

module.exports = { registrar, verificar, reenviar, iniciarSesion, perfil, sesion };
