'use strict';
const sql = require('../config/database').obtenerConexion();
const Telefono = require('../models/Telefono');

async function listar() {
  const filas = await sql`
    SELECT t.id, t.numero, t.tipo, t.activo, t.usuario_id
    FROM personal_management.telefono t
    JOIN personal_management.usuario u ON u.id = t.usuario_id
    WHERE u.estado = 1 ORDER BY t.id`;
  return filas.map(Telefono.desdeFila);
}

async function listarPorUsuario(usuarioId) {
  const filas = await sql`
    SELECT id, numero, tipo, activo, usuario_id
    FROM personal_management.telefono WHERE usuario_id = ${usuarioId} ORDER BY id`;
  return filas.map(Telefono.desdeFila);
}

async function buscar(id) {
  const [fila] = await sql`
    SELECT t.id, t.numero, t.tipo, t.activo, t.usuario_id
    FROM personal_management.telefono t
    JOIN personal_management.usuario u ON u.id = t.usuario_id
    WHERE t.id = ${id} AND u.estado = 1`;
  return fila ? Telefono.desdeFila(fila) : null;
}

async function crear(telefono) {
  const [fila] = await sql`
    INSERT INTO personal_management.telefono (numero, tipo, activo, usuario_id)
    VALUES (${telefono.numero}, ${telefono.tipo}, ${telefono.activo}, ${telefono.usuarioId})
    RETURNING id, numero, tipo, activo, usuario_id`;
  return Telefono.desdeFila(fila);
}

async function actualizar(id, telefono) {
  const [fila] = await sql`
    UPDATE personal_management.telefono
    SET numero = ${telefono.numero}, tipo = ${telefono.tipo}, activo = ${telefono.activo}, usuario_id = ${telefono.usuarioId}
    WHERE id = ${id} RETURNING id, numero, tipo, activo, usuario_id`;
  return fila ? Telefono.desdeFila(fila) : null;
}

async function eliminar(id) {
  const filas = await sql`DELETE FROM personal_management.telefono WHERE id = ${id} RETURNING id`;
  return filas.length > 0;
}

module.exports = { listar, listarPorUsuario, buscar, crear, actualizar, eliminar };
