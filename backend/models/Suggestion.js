// models/Suggestion.js
const mongoose = require('mongoose');

const suggestionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  titulo: { type: String, required: true },
  contenido: { type: String, required: true },
  macrodistrito: { type: String, default: null },
  estado: { type: String, enum: ['pendiente', 'revisado', 'archivado'], default: 'pendiente' }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

suggestionSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => { delete ret.__v; return ret; }
});

module.exports = mongoose.model('Suggestion', suggestionSchema);
