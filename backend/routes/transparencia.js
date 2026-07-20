// routes/transparencia.js
// Transparencia Pública: tabla dinámica de incidencias + exportación PDF ciudadana.
const express = require('express');
const Report = require('../models/Report');
const { publicTransparencyPdf } = require('../utils/pdf');

const router = express.Router();

function buildFilter({ q, macrodistrito, estado }) {
  const filter = {};
  if (macrodistrito) filter.macrodistrito = macrodistrito;
  if (estado) filter.estado = estado;
  if (q) {
    const regex = new RegExp(q, 'i');
    filter.$or = [{ titulo: regex }, { categoria: regex }, { macrodistrito: regex }];
  }
  return filter;
}

router.get('/', async (req, res) => {
  try {
    const filter = buildFilter(req.query);
    const rows = await Report.find(filter).populate('user', 'nombre').sort({ created_at: -1 });
    res.json({
      rows: rows.map(r => ({
        id: r._id, titulo: r.titulo, categoria: r.categoria, macrodistrito: r.macrodistrito,
        estado: r.estado, votos: r.votantes.length, created_at: r.created_at, resuelto_en: r.resuelto_en,
        autor_nombre: r.user?.nombre
      }))
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/pdf', async (req, res) => {
  try {
    const { macrodistrito, estado, q } = req.query;
    const filter = buildFilter({ q, macrodistrito, estado });
    const reports = await Report.find(filter).sort({ created_at: -1 });
    const filtroLabel = [macrodistrito, estado, q].filter(Boolean).join(' / ');
    publicTransparencyPdf(res, { filtro: filtroLabel, reports });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
