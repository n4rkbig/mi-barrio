// routes/auth.js
const rateLimit = require('express-rate-limit');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Límite de intentos para evitar fuerza bruta contra contraseñas.
// 10 intentos por IP cada 15 minutos, tanto para login como para registro.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiados intentos. Espera 15 minutos antes de volver a intentar.' }
});

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, nombre: user.nombre, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

// Registro público — siempre crea vecinos, nunca administradores.
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { nombre, ci, email, password, macrodistrito } = req.body;
    if (!nombre || !email || !password) {
      return res.status(400).json({ error: 'Nombre, correo y contraseña son obligatorios.' });
    }
    const existing = await User.findOne({ $or: [{ email }, ...(ci ? [{ ci }] : [])] });
    if (existing) return res.status(409).json({ error: 'Ya existe una cuenta con ese correo o CI.' });

    const password_hash = bcrypt.hashSync(password, 10);
    const user = await User.create({ nombre, ci: ci || undefined, email, password_hash, role: 'vecino', macrodistrito: macrodistrito || null });

    const token = signToken(user);
    res.status(201).json({ user: user.toSafeJSON(), token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login compartido para vecinos y administradores (el rol viene determinado por la BD).
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Correo y contraseña son obligatorios.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ error: 'Credenciales inválidas.' });
    if (user.status === 'suspendido') return res.status(403).json({ error: 'Cuenta suspendida. Contacte a la Alcaldía.' });

    const valid = bcrypt.compareSync(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Credenciales inválidas.' });

    const token = signToken(user);
    res.json({ user: user.toSafeJSON(), token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });
  res.json({ user: user.toSafeJSON() });
});

module.exports = router;