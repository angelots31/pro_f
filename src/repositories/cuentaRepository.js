'use strict';
// Patrón Repository: todo el SQL de las cuentas, siempre con parámetros.
const sql = require('../config/database').obtenerConexion();
const Cuenta = require('../models/Cuenta');

async function porCorreo(correo) {
  const [fila] = await sql`SELECT * FROM authentication.cuenta WHERE correo = ${correo}`;
  return Cuenta.desdeFila(fila);
}

async function porId(id) {
  const [fila] = await sql`SELECT * FROM authentication.cuenta WHERE id = ${id}`;
  return Cuenta.desdeFila(fila);
}

async function crear({ correo, nombre, passwordHash }) {
  const [fila] = await sql`
    INSERT INTO authentication.cuenta (correo, nombre, password_hash)
    VALUES (${correo}, ${nombre}, ${passwordHash}) RETURNING *`;
  return Cuenta.desdeFila(fila);
}

async function proveedoresDe(cuentaId) {
  const filas = await sql`SELECT proveedor FROM authentication.identidad WHERE cuenta_id = ${cuentaId} ORDER BY proveedor`;
  return filas.map((f) => f.proveedor);
}

/** Una sola cuenta por correo: busca por identidad, vincula por correo o crea. */
async function vincularIdentidad({ proveedor, proveedorId, correo, nombre }) {
  return sql.begin(async (tx) => {
    const [conIdentidad] = await tx`
      SELECT c.* FROM authentication.cuenta c
      JOIN authentication.identidad i ON i.cuenta_id = c.id
      WHERE i.proveedor = ${proveedor} AND i.proveedor_id = ${proveedorId}`;
    if (conIdentidad) return Cuenta.desdeFila(conIdentidad);

    // Si la cuenta no estaba verificada se anula su contraseña (la pudo crear otra persona).
    const [fila] = await tx`
      INSERT INTO authentication.cuenta AS c (correo, nombre, verificada)
      VALUES (${correo}, ${nombre}, TRUE)
      ON CONFLICT (correo) DO UPDATE
      SET password_hash = CASE WHEN c.verificada THEN c.password_hash ELSE NULL END,
          verificada = TRUE
      RETURNING *`;
    await tx`
      INSERT INTO authentication.identidad (cuenta_id, proveedor, proveedor_id)
      VALUES (${fila.id}, ${proveedor}, ${proveedorId})`;
    await tx`UPDATE authentication.codigo_verificacion SET usado = TRUE WHERE cuenta_id = ${fila.id}`;
    return Cuenta.desdeFila(fila);
  });
}

module.exports = { porCorreo, porId, crear, proveedoresDe, vincularIdentidad };
