'use strict';
// Patrón Repository: todo el SQL de personas vive aquí y siempre con parámetros.
const sql = require('../config/database').obtenerConexion();
const Usuario = require('../models/Usuario');

async function listarActivos() {
  const filas = await sql`
    SELECT id, nombre, apellido, TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento, ciudad
    FROM personal_management.usuario WHERE estado = 1 ORDER BY apellido, nombre, id`;
  return filas.map(Usuario.desdeFila);
}

async function buscarActivo(id) {
  const [fila] = await sql`
    SELECT id, nombre, apellido, TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento, ciudad
    FROM personal_management.usuario WHERE id = ${id} AND estado = 1`;
  return fila ? Usuario.desdeFila(fila) : null;
}

async function crear(usuario) {
  const [fila] = await sql`
    INSERT INTO personal_management.usuario (nombre, apellido, fecha_nacimiento, ciudad)
    VALUES (${usuario.nombre}, ${usuario.apellido}, ${usuario.fechaNacimiento}, ${usuario.ciudad})
    RETURNING id`;
  return fila.id;
}

async function actualizar(id, usuario) {
  const filas = await sql`
    UPDATE personal_management.usuario
    SET nombre = ${usuario.nombre}, apellido = ${usuario.apellido},
        fecha_nacimiento = ${usuario.fechaNacimiento}, ciudad = ${usuario.ciudad}
    WHERE id = ${id} AND estado = 1 RETURNING id`;
  return filas.length > 0;
}

async function borrarLogico(id) {
  const filas = await sql`
    UPDATE personal_management.usuario SET estado = 0 WHERE id = ${id} AND estado = 1 RETURNING id`;
  return filas.length > 0;
}

module.exports = { listarActivos, buscarActivo, crear, actualizar, borrarLogico };
