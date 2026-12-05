'use strict';
const AppError = require('../utils/AppError');
const Usuario = require('../models/Usuario');
const v = require('../models/validadores');
const usuarios = require('../repositories/usuarioRepository');
const telefonos = require('../repositories/telefonoRepository');
const perfiles = require('../repositories/perfilSocialRepository');

const noExiste = () => new AppError(404, 'La persona no existe');

async function listar() {
  const [personas, todosTelefonos, todosPerfiles] = await Promise.all([
    usuarios.listarActivos(),
    telefonos.listar(),
    perfiles.listar(),
  ]);
  const porId = new Map(personas.map((p) => [p.id, p]));
  todosTelefonos.forEach((t) => porId.get(t.usuarioId)?.agregarTelefono(t));
  todosPerfiles.forEach((p) => porId.get(p.usuarioId)?.agregarPerfil(p));
  return personas;
}

async function obtener(idEntrada) {
  const id = v.id(idEntrada);
  const persona = await usuarios.buscarActivo(id);
  if (!persona) throw noExiste();
  (await telefonos.listarPorUsuario(id)).forEach((t) => persona.agregarTelefono(t));
  (await perfiles.listarPorUsuario(id)).forEach((p) => persona.agregarPerfil(p));
  return persona;
}

async function crear(datos) {
  const id = await usuarios.crear(Usuario.desdeEntrada(datos));
  return obtener(id);
}

async function actualizar(idEntrada, datos) {
  const id = v.id(idEntrada);
  if (!(await usuarios.actualizar(id, Usuario.desdeEntrada(datos)))) throw noExiste();
  return obtener(id);
}

async function eliminar(idEntrada) {
  if (!(await usuarios.borrarLogico(v.id(idEntrada)))) throw noExiste();
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
