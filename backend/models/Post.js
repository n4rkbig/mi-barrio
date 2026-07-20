// models/Post.js
// Publicaciones de la pestaña "Explorar" (antes "Ayni Social").
const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  contenido: { type: String, required: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

const postSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  report: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', default: null },
  contenido: { type: String, default: '' },
  imagen: { type: String, default: null },
  categoria: { type: String, default: 'general' },
  macrodistrito: { type: String, default: null },
  reacciones: {
    me_gusta: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    me_importa: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    entristece: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    apoyar: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  comentarios: [commentSchema]
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('Post', postSchema);
