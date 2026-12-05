'use strict';
const sql = require('../config/database').obtenerConexion();

const MINUTOS_VERIFICACION = 15;
const MINUTOS_OAUTH = 5;
const MINUTOS_STATE = 10;
const MAX_INTENTOS = 5;

/** El código nuevo anula los anteriores. */
async function guardarVerificacion(cuentaId, codigoHash) {
  await sql.begin(async (tx) => {
    await tx`UPDATE authentication.codigo_verificacion SET usado = TRUE WHERE cuenta_id = ${cuentaId}`;
    await tx`
      INSERT INTO authentication.codigo_verificacion (cuenta_id, codigo_hash, expira_en)
      VALUES (${cuentaId}, ${codigoHash}, now() + make_interval(mins => ${MINUTOS_VERIFICACION}))`;
  });
}

/** Cuenta el intento en la misma sentencia para que no se pueda superar el límite. */
async function registrarIntento(cuentaId) {
  const [fila] = await sql`
    UPDATE authentication.codigo_verificacion SET intentos = intentos + 1
    WHERE cuenta_id = ${cuentaId} AND usado = FALSE AND expira_en > now() AND intentos < ${MAX_INTENTOS}
    RETURNING id, codigo_hash`;
  return fila || null;
}

async function consumirVerificacion(codigoId, cuentaId) {
  return sql.begin(async (tx) => {
    const usados = await tx`
      UPDATE authentication.codigo_verificacion SET usado = TRUE
      WHERE id = ${codigoId} AND usado = FALSE RETURNING id`;
    if (!usados.length) return false;
    await tx`UPDATE authentication.cuenta SET verificada = TRUE WHERE id = ${cuentaId}`;
    return true;
  });
}

async function guardarCodigoOAuth(cuentaId, codigoHash) {
  await sql`
    INSERT INTO authentication.codigo_oauth (codigo_hash, cuenta_id, expira_en)
    VALUES (${codigoHash}, ${cuentaId}, now() + make_interval(mins => ${MINUTOS_OAUTH}))`;
}

/** Un solo uso: se borra al canjearlo. */
async function consumirCodigoOAuth(codigoHash) {
  const [fila] = await sql`
    DELETE FROM authentication.codigo_oauth
    WHERE codigo_hash = ${codigoHash} AND expira_en > now() RETURNING cuenta_id`;
  return fila ? fila.cuenta_id : null;
}

async function guardarState(stateHash, proveedor) {
  await sql`DELETE FROM authentication.oauth_state WHERE expira_en < now()`;
  await sql`
    INSERT INTO authentication.oauth_state (state_hash, proveedor, expira_en)
    VALUES (${stateHash}, ${proveedor}, now() + make_interval(mins => ${MINUTOS_STATE}))`;
}

async function consumirState(stateHash, proveedor) {
  const filas = await sql`
    DELETE FROM authentication.oauth_state
    WHERE state_hash = ${stateHash} AND proveedor = ${proveedor} AND expira_en > now()
    RETURNING proveedor`;
  return filas.length > 0;
}

module.exports = {
  MINUTOS_VERIFICACION,
  guardarVerificacion,
  registrarIntento,
  consumirVerificacion,
  guardarCodigoOAuth,
  consumirCodigoOAuth,
  guardarState,
  consumirState,
};
