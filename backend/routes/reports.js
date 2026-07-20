// routes/reports.js
// Mapa Unificado de Alertas y Emergencias Ciudadanas.
const express = require('express');
const Report = require('../models/Report');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { tipo, macrodistrito, estado } = req.query;
    const filter = {};
    if (tipo) filter.tipo = tipo;
    if (macrodistrito) filter.macrodistrito = macrodistrito;
    if (estado) filter.estado = estado;

    const reports = await Report.find(filter).populate('user', 'nombre').sort({ created_at: -1 });
    const withAuthor = reports.map(r => ({ ...r.toJSON(), autor_nombre: r.user?.nombre }));
    res.json({ reports: withAuthor });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id).populate('user', 'nombre');
    if (!report) return res.status(404).json({ error: 'Reporte no encontrado.' });
    res.json({ report: { ...report.toJSON(), autor_nombre: report.user?.nombre } });
  } catch (err) { res.status(404).json({ error: 'Reporte no encontrado.' }); }
});

router.post('/', requireAuth, upload.single('imagen_antes'), async (req, res) => {
  try {
    const { tipo, categoria, titulo, descripcion, macrodistrito, lat, lng } = req.body;
    if (!tipo || !categoria || !titulo || !macrodistrito || !lat || !lng) {
      return res.status(400).json({ error: 'Faltan campos obligatorios del reporte.' });
    }
    const estadoInicial = tipo === 'emergencia' ? 'rojo' : 'naranja';
    const imagen_antes = req.file ? `/uploads/${req.file.filename}` : null;

    const report = await Report.create({
      user: req.user.id, tipo, categoria, titulo, descripcion: descripcion || '',
      macrodistrito, lat: parseFloat(lat), lng: parseFloat(lng), estado: estadoInicial, imagen_antes
    });
    res.status(201).json({ report });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// "Me pasa lo mismo" — upvote a pines naranjas de infraestructura.
router.post('/:id/votar', requireAuth, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Reporte no encontrado.' });
    if (report.estado !== 'naranja') {
      return res.status(400).json({ error: 'Solo se puede votar en reportes de infraestructura pendientes.' });
    }
    if (report.votantes.some(v => v.toString() === req.user.id)) {
      return res.status(409).json({ error: 'Ya diste "Me pasa lo mismo" en este reporte.' });
    }
    report.votantes.push(req.user.id);
    await report.save();
    res.json({ report });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Cierre de caso (solo admin): naranja->verde o rojo->azul, con foto de respaldo obligatoria.
router.put('/:id/cerrar', requireAuth, requireAdmin, upload.single('imagen_despues'), async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Reporte no encontrado.' });
    if (!req.file) return res.status(400).json({ error: 'La foto de respaldo de la solución es obligatoria.' });

    const nuevoEstado = report.estado === 'naranja' ? 'verde' : report.estado === 'rojo' ? 'azul' : null;
    if (!nuevoEstado) return res.status(400).json({ error: 'Este reporte ya fue cerrado o no admite cierre.' });

    report.estado = nuevoEstado;
    report.imagen_despues = `/uploads/${req.file.filename}`;
    report.resuelto_por = req.user.id;
    report.resuelto_en = new Date();
    await report.save();

    res.json({ report });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
