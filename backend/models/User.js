// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  ci: { type: String, unique: true, sparse: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password_hash: { type: String, required: true },
  role: { type: String, enum: ['vecino', 'admin'], default: 'vecino' },
  macrodistrito: { type: String, default: null },
  status: { type: String, enum: ['activo', 'suspendido'], default: 'activo' }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

userSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => { delete ret.__v; return ret; }
});

userSchema.methods.toSafeJSON = function () {
  const obj = this.toJSON();
  delete obj.password_hash;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
