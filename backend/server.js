// server.js
// Punto de entrada principal del backend de Mi Barrio.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./db/connection');

const authRoutes = require('./routes/auth');
const reportRoutes = require('./routes/reports');
const postRoutes = require('./routes/posts');
const suggestionRoutes = require('./routes/suggestions');
const transparenciaRoutes = require('./routes/transparencia');
const adminRoutes = require('./routes/admin');

const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
if (!process.env.FRONTEND_URL) {
  console.warn('FRONTEND_URL no está definido en .env — usando http://localhost:5173 por defecto.');
  console.warn('Defínelo explícitamente en producción para evitar orígenes no autorizados.');
}
app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Mi Barrio API', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/sugerencias', suggestionRoutes);
app.use('/api/transparencia', transparenciaRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado.' });
});

// Manejador de errores centralizado (incluye errores de Multer/subida de archivos).
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor.' });
});

const PORT = process.env.PORT || 4000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🏘️  Mi Barrio API corriendo en http://localhost:${PORT}`);
  });
});
