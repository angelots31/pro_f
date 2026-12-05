'use strict';
const sql = require('../config/database').obtenerConexion();
const RedSocial = require('../models/RedSocial');

async function listar() {
  const filas = await sql`SELECT id, nombre FROM personal_management.red_social ORDER BY nombre`;
  return filas.map((fila) => new RedSocial(fila));
}

async function buscar(id) {
  const [fila] = await sql`SELECT id, nombre FROM personal_management.red_social WHERE id = ${id}`;
  return fila ? new RedSocial(fila) : null;
}

async function crear(red) {
  const [fila] = await sql`
    INSERT INTO personal_management.red_social (nombre) VALUES (${red.nombre}) RETURNING id, nombre`;
  return new RedSocial(fila);
}

async function actualizar(id, red) {
  const [fila] = await sql`
    UPDATE personal_management.red_social SET nombre = ${red.nombre} WHERE id = ${id} RETURNING id, nombre`;
  return fila ? new RedSocial(fila) : null;
}

async function tienePerfiles(id) {
  const filas = await sql`SELECT 1 AS uno FROM personal_management.perfil_social WHERE red_social_id = ${id} LIMIT 1`;
  return filas.length > 0;
}

async function eliminar(id) {
  const filas = await sql`DELETE FROM personal_management.red_social WHERE id = ${id} RETURNING id`;
  return filas.length > 0;
}

module.exports = { listar, buscar, crear, actualizar, tienePerfiles, eliminar };
