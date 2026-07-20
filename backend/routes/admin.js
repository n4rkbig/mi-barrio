// routes/admin.js
// Panel Interno de la Alcaldía (Backoffice): CRUD de usuarios, sugerencias, dashboard y PDF ejecutivo.
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Report = require('../models/Report');
const Suggestion = require('../models/Suggestion');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { adminExecutivePdf } = require('../utils/pdf');

const router = express.Router();
router.use(requireAuth, requireAdmin);

// --- CRUD de Usuarios ---
router.get('/usuarios', async (req, res) => {
  try {
    const usuarios = await User.find().sort({ created_at: -1 });
    res.json({ usuarios: usuarios.map(u => u.toSafeJSON()) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/usuarios', async (req, res) => {
  try {
    const { nombre, ci, email, password, role, macrodistrito } = req.body;
    if (!nombre || !email || !password || !role) {
      return res.status(400).json({ error: 'Nombre, correo, contraseña y rol son obligatorios.' });
    }
    const existing = await User.findOne({ $or: [{ email }, ...(ci ? [{ ci }] : [])] });
    if (existing) return res.status(409).json({ error: 'Ya existe un usuario con ese correo o CI.' });

    const password_hash = bcrypt.hashSync(password, 10);
    const usuario = await User.create({ nombre, ci: ci || undefined, email, password_hash, role, macrodistrito: macrodistrito || null });
    res.status(201).json({ usuario: usuario.toSafeJSON() });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/usuarios/:id', async (req, res) => {
  try {
    const usuario = await User.findById(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });

    const { nombre, macrodistrito, role, status, password } = req.body;
    if (nombre !== undefined) usuario.nombre = nombre;
    if (macrodistrito !== undefined) usuario.macrodistrito = macrodistrito;
    if (role !== undefined) usuario.role = role;
    if (status !== undefined) usuario.status = status;
    if (password) usuario.password_hash = bcrypt.hashSync(password, 10);

    await usuario.save();
    res.json({ usuario: usuario.toSafeJSON() });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch('/usuarios/:id/estado', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['activo', 'suspendido'].includes(status)) return res.status(400).json({ error: 'Estado inválido.' });
    const usuario = await User.findById(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });
    usuario.status = status;
    await usuario.save();
    res.json({ ok: true, status });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/usuarios/:id', async (req, res) => {
  try {
    const usuario = await User.findByIdAndDelete(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- Gestión de sugerencias ---
router.get('/sugerencias', async (req, res) => {
  try {
    const sugerencias = await Suggestion.find().populate('user', 'nombre').sort({ created_at: -1 });
    res.json({ sugerencias: sugerencias.map(s => ({ ...s.toJSON(), autor_nombre: s.user?.nombre })) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch('/sugerencias/:id', async (req, res) => {
  try {
    const { estado } = req.body;
    if (!['pendiente', 'revisado', 'archivado'].includes(estado)) return res.status(400).json({ error: 'Estado inválido.' });
    const sugerencia = await Suggestion.findById(req.params.id);
    if (!sugerencia) return res.status(404).json({ error: 'Sugerencia no encontrada.' });
    sugerencia.estado = estado;
    await sugerencia.save();
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- Dashboard de estadísticas (Chart.js en frontend) ---
router.get('/dashboard', async (req, res) => {
  try {
    const conteo = await Report.aggregate([{ $group: { _id: '$estado', total: { $sum: 1 } } }]);
    const stats = { naranja: 0, verde: 0, rojo: 0, azul: 0 };
    conteo.forEach(c => { stats[c._id] = c.total; });

    const topMacrodistritos = await Report.aggregate([
      { $group: { _id: '$macrodistrito', total: { $sum: 1 } } },
      { $sort: { total: -1 } },
      { $limit: 8 }
    ]);

    const porDia = await Report.aggregate([
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } }, total: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const eficiencia = stats.naranja + stats.verde > 0
      ? Math.round((stats.verde / (stats.naranja + stats.verde)) * 100)
      : 0;

    res.json({
      stats: { ...stats, eficiencia },
      topMacrodistritos: topMacrodistritos.map(m => ({ macrodistrito: m._id, total: m.total })),
      porDia: porDia.map(d => ({ fecha: d._id, total: d.total }))
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- PDF ejecutivo por día / semana / mes ---
router.get('/reportes/pdf', async (req, res) => {
  try {
    const periodo = req.query.periodo || 'mes';
    let desde = new Date();
    if (periodo === 'dia') desde.setDate(desde.getDate() - 1);
    else if (periodo === 'semana') desde.setDate(desde.getDate() - 7);
    else desde.setMonth(desde.getMonth() - 1);

    const reports = await Report.find({ created_at: { $gte: desde } }).sort({ created_at: -1 });

    const conteo = { naranja: 0, verde: 0, rojo: 0, azul: 0 };
    reports.forEach(r => { conteo[r.estado] = (conteo[r.estado] || 0) + 1; });
    const eficiencia = conteo.naranja + conteo.verde > 0
      ? Math.round((conteo.verde / (conteo.naranja + conteo.verde)) * 100)
      : 0;

    adminExecutivePdf(res, {
      periodo: periodo === 'dia' ? 'Últimas 24 horas' : periodo === 'semana' ? 'Última semana' : 'Último mes',
      stats: { ...conteo, eficiencia },
      reports
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
