// routes/posts.js
// Pestaña "Explorar" — feed social comunitario.
const express = require('express');
const Post = require('../models/Post');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

function serializePost(p) {
  const obj = p.toObject();
  return {
    id: obj._id,
    user_id: obj.user._id || obj.user,
    autor_nombre: obj.user?.nombre,
    autor_macrodistrito: obj.user?.macrodistrito,
    report_id: obj.report?._id || obj.report || null,
    reporte_titulo: obj.report?.titulo,
    reporte_estado: obj.report?.estado,
    reporte_categoria: obj.report?.categoria,
    contenido: obj.contenido,
    imagen: obj.imagen,
    categoria: obj.categoria,
    macrodistrito: obj.macrodistrito,
    created_at: obj.created_at,
    reacciones: {
      me_gusta: obj.reacciones.me_gusta.length,
      me_importa: obj.reacciones.me_importa.length,
      entristece: obj.reacciones.entristece.length,
      apoyar: obj.reacciones.apoyar.length
    },
    comentarios: obj.comentarios.length
  };
}

router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('user', 'nombre macrodistrito')
      .populate('report', 'titulo estado categoria')
      .sort({ created_at: -1 });
    res.json({ posts: posts.map(serializePost) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Publicación directa comunitaria (mascotas/personas perdidas, sin necesidad de reporte formal en el mapa).
router.post('/', requireAuth, upload.single('imagen'), async (req, res) => {
  try {
    const { contenido, categoria, macrodistrito, report_id } = req.body;
    if (!contenido && !req.file) {
      return res.status(400).json({ error: 'La publicación necesita contenido de texto o una imagen.' });
    }
    const imagen = req.file ? `/uploads/${req.file.filename}` : null;
    const post = await Post.create({
      user: req.user.id, report: report_id || null, contenido: contenido || '',
      imagen, categoria: categoria || 'general', macrodistrito: macrodistrito || null
    });
    res.status(201).json({ post });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Reaccionar (Me Gusta, Me Importa, Entristece, Apoyar) — una reacción por usuario por post.
router.post('/:id/reaccionar', requireAuth, async (req, res) => {
  try {
    const { tipo } = req.body;
    const permitidos = ['me_gusta', 'me_importa', 'entristece', 'apoyar'];
    if (!permitidos.includes(tipo)) return res.status(400).json({ error: 'Tipo de reacción inválido.' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Publicación no encontrada.' });

    // Quitar cualquier reacción previa del usuario y aplicar la nueva (una reacción por usuario).
    for (const key of permitidos) {
      post.reacciones[key] = post.reacciones[key].filter(id => id.toString() !== req.user.id);
    }
    post.reacciones[tipo].push(req.user.id);
    await post.save();

    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id/comentarios', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('comentarios.user', 'nombre');
    if (!post) return res.status(404).json({ error: 'Publicación no encontrada.' });
    const comentarios = post.comentarios.map(c => ({
      id: c._id, contenido: c.contenido, created_at: c.created_at, autor_nombre: c.user?.nombre
    }));
    res.json({ comentarios });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/:id/comentarios', requireAuth, async (req, res) => {
  try {
    const { contenido } = req.body;
    if (!contenido || !contenido.trim()) return res.status(400).json({ error: 'El comentario no puede estar vacío.' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Publicación no encontrada.' });

    post.comentarios.push({ user: req.user.id, contenido: contenido.trim() });
    await post.save();
    const last = post.comentarios[post.comentarios.length - 1];
    res.status(201).json({ comentario: { id: last._id, contenido: last.contenido, created_at: last.created_at, autor_nombre: req.user.nombre } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
