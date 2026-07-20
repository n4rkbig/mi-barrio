// routes/suggestions.js
// Buzón de Sugerencias y Mejoras Urbanas.
const express = require('express');
const Suggestion = require('../models/Suggestion');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const suggestions = await Suggestion.find({ user: req.user.id }).sort({ created_at: -1 });
    res.json({ suggestions });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { titulo, contenido, macrodistrito } = req.body;
    if (!titulo || !contenido) return res.status(400).json({ error: 'Título y contenido son obligatorios.' });

    const suggestion = await Suggestion.create({ user: req.user.id, titulo, contenido, macrodistrito: macrodistrito || null });
    res.status(201).json({ suggestion });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
