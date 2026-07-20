// utils/pdf.js
// Genera reportes PDF ciudadanos y ejecutivos usando PDFKit.
const PDFDocument = require('pdfkit');

function buildHeader(doc, title, subtitle) {
  doc.rect(0, 0, doc.page.width, 90).fill('#0B3D91');
  doc.fillColor('#FFFFFF').fontSize(20).font('Helvetica-Bold')
    .text('Mi Barrio', 40, 25);
  doc.fontSize(11).font('Helvetica').text('Gobierno Autónomo Municipal de La Paz', 40, 50);
  doc.fontSize(14).font('Helvetica-Bold').text(title, 40, 68);
  doc.fillColor('#000000');
  doc.moveDown(4);
  if (subtitle) {
    doc.fontSize(10).fillColor('#555555').text(subtitle, 40, 100);
    doc.moveDown();
  }
  doc.y = 120;
}

function publicTransparencyPdf(res, { filtro, reports }) {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="reporte-transparencia-mi-barrio.pdf"');
  doc.pipe(res);

  buildHeader(doc, 'Reporte de Transparencia Ciudadana', `Filtro aplicado: ${filtro || 'Todos los macrodistritos'} — Generado: ${new Date().toLocaleString('es-BO')}`);

  doc.fontSize(11).fillColor('#000');
  doc.text(`Total de reportes incluidos: ${reports.length}`, { paragraphGap: 10 });
  doc.moveDown(0.5);

  reports.forEach((r, i) => {
    doc.font('Helvetica-Bold').fontSize(11).text(`${i + 1}. ${r.titulo}`);
    doc.font('Helvetica').fontSize(9).fillColor('#333')
      .text(`Categoría: ${r.categoria}  |  Macrodistrito: ${r.macrodistrito}  |  Estado: ${r.estado.toUpperCase()}`)
      .text(`Reportado: ${r.created_at.toLocaleString ? r.created_at.toLocaleString('es-BO') : r.created_at}${r.resuelto_en ? '  |  Resuelto: ' + new Date(r.resuelto_en).toLocaleString('es-BO') : ''}`);
    doc.moveDown(0.6);
    doc.fillColor('#000');
  });

  doc.end();
}

function adminExecutivePdf(res, { periodo, stats, reports }) {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="reporte-ejecutivo-mi-barrio.pdf"');
  doc.pipe(res);

  buildHeader(doc, 'Reporte Ejecutivo Administrativo', `Periodo: ${periodo} — Generado: ${new Date().toLocaleString('es-BO')}`);

  doc.font('Helvetica-Bold').fontSize(12).text('Resumen de Gestión');
  doc.font('Helvetica').fontSize(10);
  doc.text(`Pines naranjas (pendientes de infraestructura): ${stats.naranja}`);
  doc.text(`Pines verdes (reparados): ${stats.verde}`);
  doc.text(`Pines rojos (emergencias activas): ${stats.rojo}`);
  doc.text(`Pines azules (emergencias resueltas): ${stats.azul}`);
  doc.text(`Eficiencia municipal (verde / (naranja+verde)): ${stats.eficiencia}%`);
  doc.moveDown();

  doc.font('Helvetica-Bold').fontSize(12).text('Detalle de Reportes Críticos Pendientes');
  doc.font('Helvetica').fontSize(9);
  const pendientes = reports.filter(r => r.estado === 'naranja' || r.estado === 'rojo');
  if (pendientes.length === 0) {
    doc.text('No hay reportes críticos pendientes en el periodo seleccionado.');
  } else {
    pendientes.forEach((r, i) => {
      doc.text(`${i + 1}. [${r.estado.toUpperCase()}] ${r.titulo} — ${r.macrodistrito} — Votos: ${r.votantes ? r.votantes.length : 0}`);
    });
  }

  doc.end();
}

module.exports = { publicTransparencyPdf, adminExecutivePdf };
