'use strict';
// El PDF se genera con el paquete pdf-lib (npm install pdf-lib).
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const ANCHO = 595.28; // A4
const ALTO = 841.89;
const MARGEN = 50;
const PIE = 60;

class PdfBuilder {
  #doc; #normal; #negrita; #pagina; #y;

  static async crear() {
    const builder = new PdfBuilder();
    builder.#doc = await PDFDocument.create();
    builder.#normal = await builder.#doc.embedFont(StandardFonts.Helvetica);
    builder.#negrita = await builder.#doc.embedFont(StandardFonts.HelveticaBold);
    builder.#nuevaPagina();
    return builder;
  }

  #nuevaPagina() {
    this.#pagina = this.#doc.addPage([ANCHO, ALTO]);
    this.#y = ALTO - MARGEN;
  }

  /** Reemplaza lo que la fuente no puede dibujar (por ejemplo, emojis). */
  #limpiar(texto) {
    return [...String(texto).normalize('NFC').replace(/\s/g, ' ')]
      .map((caracter) => {
        try {
          this.#normal.encodeText(caracter);
          return caracter;
        } catch {
          return '?';
        }
      })
      .join('');
  }

  /** Divide en líneas que caben; parte también palabras largas como las URL. */
  #dividir(texto, fuente, tamano, anchoMaximo) {
    const cabe = (t) => fuente.widthOfTextAtSize(t, tamano) <= anchoMaximo;
    const lineas = [];
    let actual = '';
    for (const palabra of this.#limpiar(texto).split(' ')) {
      const candidata = actual ? `${actual} ${palabra}` : palabra;
      if (cabe(candidata)) {
        actual = candidata;
        continue;
      }
      if (actual) lineas.push(actual);
      actual = '';
      for (const caracter of palabra) {
        if (!cabe(actual + caracter)) {
          lineas.push(actual);
          actual = '';
        }
        actual += caracter;
      }
    }
    if (actual) lineas.push(actual);
    return lineas;
  }

  asegurarEspacio(alto) {
    if (this.#y - alto < PIE) this.#nuevaPagina();
  }

  escribir(texto, { tamano = 10, negrita = false, sangria = 0, color = rgb(0.1, 0.1, 0.1) } = {}) {
    const fuente = negrita ? this.#negrita : this.#normal;
    const interlineado = tamano * 1.45;
    for (const linea of this.#dividir(texto, fuente, tamano, ANCHO - MARGEN * 2 - sangria)) {
      this.asegurarEspacio(interlineado);
      this.#y -= interlineado;
      this.#pagina.drawText(linea, { x: MARGEN + sangria, y: this.#y, size: tamano, font: fuente, color });
    }
  }

  separador() {
    // Si no queda espacio, el salto de página ya separa: no se dibuja la línea.
    if (this.#y - 16 < PIE) {
      this.#nuevaPagina();
      return;
    }
    this.#y -= 8;
    this.#pagina.drawLine({
      start: { x: MARGEN, y: this.#y },
      end: { x: ANCHO - MARGEN, y: this.#y },
      thickness: 0.5,
      color: rgb(0.7, 0.7, 0.7),
    });
    this.#y -= 8;
  }

  /** La numeración se dibuja al final, cuando ya se conoce el total. */
  async terminar() {
    const paginas = this.#doc.getPages();
    paginas.forEach((pagina, indice) => {
      const texto = `Página ${indice + 1} de ${paginas.length}`;
      const ancho = this.#normal.widthOfTextAtSize(texto, 9);
      pagina.drawText(texto, { x: (ANCHO - ancho) / 2, y: 30, size: 9, font: this.#normal });
    });
    return Buffer.from(await this.#doc.save());
  }
}

module.exports = PdfBuilder;
