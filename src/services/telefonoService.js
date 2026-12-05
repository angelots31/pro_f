'use strict';
const AppError = require('../utils/AppError');
const Telefono = require('../models/Telefono');
const v = require('../models/validadores');
const telefonos = require('../repositories/telefonoRepository');
const usuarios = require('../repositories/usuarioRepository');
const cadena = require('./cadenaValidacion');

const noExiste = () => new AppError(404, 'El teléfono no existe');

const listar = () => telefonos.listar();

async function listarPorUsuario(idEntrada) {
  const usuarioId = v.id(idEntrada, 'usuarioId');
  if (!(await usuarios.buscarActivo(usuarioId))) throw new AppError(404, 'La persona no existe');
  return telefonos.listarPorUsuario(usuarioId);
}

async function crear(datos) {
  const { numero, tipo, activo, usuarioId } = v.cuerpo(datos);
  const telefono = new Telefono({ numero, tipo, activo, usuarioId });
  await cadena.validarDuenoTelefono({ usuarioId: telefono.usuarioId });
  return telefonos.crear(telefono);
}

async function actualizar(idEntrada, datos) {
  const id = v.id(idEntrada);
  const { numero, tipo, activo, usuarioId } = v.cuerpo(datos);
  const actual = await telefonos.buscar(id);
  if (!actual) throw noExiste();
  const telefono = new Telefono({
    numero,
    tipo,
    activo: activo === undefined ? actual.activo : activo,
    usuarioId: usuarioId === undefined ? actual.usuarioId : usuarioId,
  });
  await cadena.validarDuenoTelefono({ usuarioId: telefono.usuarioId });
  const guardado = await telefonos.actualizar(id, telefono);
  if (!guardado) throw noExiste();
  return guardado;
}

async function eliminar(idEntrada) {
  if (!(await telefonos.eliminar(v.id(idEntrada)))) throw noExiste();
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
