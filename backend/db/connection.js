// db/connection.js
// Conexión a MongoDB usando Mongoose.
const mongoose = require('mongoose');
require('dotenv').config();

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mibarrio';
  try {
    await mongoose.connect(uri);
    console.log(`🍃 Conectado a MongoDB: ${uri}`);
  } catch (err) {
    console.error('❌ Error al conectar a MongoDB:', err.message);
    console.error('   Verifica que MongoDB esté corriendo y que MONGO_URI en tu .env sea correcto.');
    process.exit(1);
  }
}

module.exports = connectDB;
