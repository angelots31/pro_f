'use strict';
// Patrón Facade: generarReporte() consulta, organiza y dibuja el PDF.
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const gestionClient = require('../clients/gestionClient');
const PersonaReporte = require('../models/PersonaReporte');
const PdfBuilder = require('./pdfBuilder');

const ZONA = 'America/Bogota';

function dibujarLista(pdf, titulo, elementos) {
  pdf.asegurarEspacio(32);
  pdf.escribir(titulo, { negrita: true, sangria: 10 });
  (elementos.length ? elementos : ['Sin registros']).forEach((e) => pdf.escribir(e, { sangria: 22 }));
}

async function dibujar(personas, correo, ahora) {
  const pdf = await PdfBuilder.crear();
  const generado = new Intl.DateTimeFormat('es-CO', { timeZone: ZONA, dateStyle: 'long', timeStyle: 'short' }).format(ahora);

  pdf.escribir('Reporte de personal registrado', { tamano: 18, negrita: true });
  pdf.escribir(`Generado: ${generado} (hora de Colombia)`);
  pdf.escribir(`Solicitado por: ${correo}`);
  pdf.escribir(`Total de personas: ${personas.length}`);
  pdf.separador();

  if (!personas.length) pdf.escribir('No hay personas registradas.', { tamano: 12 });

  personas.forEach((persona, indice) => {
    pdf.asegurarEspacio(90); // evita dejar el nombre solo al final de la página
    pdf.escribir(`${indice + 1}. ${persona.nombreCompleto}`, { tamano: 12, negrita: true });
    pdf.escribir(
      `Fecha de nacimiento: ${persona.fechaNacimiento}   Edad: ${persona.edad}   Ciudad: ${persona.ciudad}`,
      { sangria: 10 },
    );
    dibujarLista(pdf, 'Teléfonos', persona.telefonos);
    dibujarLista(pdf, 'Perfiles sociales', persona.perfiles);
    pdf.separador();
  });

  return pdf.terminar();
}

async function generarReporte({ token, correo }) {
  const datos = await gestionClient.obtenerPersonas(token);
  let personas;
  try {
    personas = datos.map((d) => new PersonaReporte(d));
  } catch (error) {
    logger.error('Datos incompletos de gestión', error);
    throw new AppError(502, 'El servicio de gestión de personal entregó datos incompletos');
  }
  try {
    const ahora = new Date();
    const fecha = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(ahora);
    return { nombre: `reporte_personas_${fecha}.pdf`, contenido: await dibujar(personas, correo, ahora) };
  } catch (error) {
    logger.error('Error al generar el PDF', error);
    throw new AppError(500, 'No fue posible generar el PDF');
  }
}

module.exports = { generarReporte };
