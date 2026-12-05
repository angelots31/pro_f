'use strict';
const sql = require('../config/database').obtenerConexion();
const PerfilSocial = require('../models/PerfilSocial');

async function listar() {
  const filas = await sql`
    SELECT p.red_social_id, p.usuario_id, p.url_perfil, r.nombre AS red_social
    FROM personal_management.perfil_social p
    JOIN personal_management.red_social r ON r.id = p.red_social_id
    JOIN personal_management.usuario u ON u.id = p.usuario_id
    WHERE u.estado = 1 ORDER BY p.usuario_id, r.nombre`;
  return filas.map(PerfilSocial.desdeFila);
}

async function listarPorUsuario(usuarioId) {
  const filas = await sql`
    SELECT p.red_social_id, p.usuario_id, p.url_perfil, r.nombre AS red_social
    FROM personal_management.perfil_social p
    JOIN personal_management.red_social r ON r.id = p.red_social_id
    WHERE p.usuario_id = ${usuarioId} ORDER BY r.nombre`;
  return filas.map(PerfilSocial.desdeFila);
}

async function existe(redSocialId, usuarioId) {
  const filas = await sql`
    SELECT 1 AS uno FROM personal_management.perfil_social
    WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}`;
  return filas.length > 0;
}

async function crear(perfil) {
  await sql`
    INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
    VALUES (${perfil.redSocialId}, ${perfil.usuarioId}, ${perfil.urlPerfil})`;
}

async function actualizar(perfil) {
  const filas = await sql`
    UPDATE personal_management.perfil_social SET url_perfil = ${perfil.urlPerfil}
    WHERE red_social_id = ${perfil.redSocialId} AND usuario_id = ${perfil.usuarioId}
    RETURNING usuario_id`;
  return filas.length > 0;
}

async function eliminar(redSocialId, usuarioId) {
  const filas = await sql`
    DELETE FROM personal_management.perfil_social
    WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId} RETURNING usuario_id`;
  return filas.length > 0;
}

module.exports = { listar, listarPorUsuario, existe, crear, actualizar, eliminar };
