// models/Report.js
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tipo: { type: String, enum: ['infraestructura', 'emergencia'], required: true },
  categoria: { type: String, required: true },
  titulo: { type: String, required: true },
  descripcion: { type: String, default: '' },
  macrodistrito: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  estado: { type: String, enum: ['naranja', 'verde', 'rojo', 'azul'], default: 'naranja' },
  imagen_antes: { type: String, default: null },
  imagen_despues: { type: String, default: null },
  votantes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  resuelto_por: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  resuelto_en: { type: Date, default: null }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

reportSchema.virtual('votos').get(function () { return this.votantes.length; });
reportSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => { delete ret.__v; return ret; }
});

module.exports = mongoose.model('Report', reportSchema);
