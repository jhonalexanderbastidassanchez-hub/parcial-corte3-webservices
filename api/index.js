require('dotenv').config();
const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;

let cachedClient = null;
let cachedDb = null;

async function connectToDatabase() {
  if (cachedDb) return cachedDb;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('La variable de entorno MONGODB_URI no está definida.');
  }

  const client = new MongoClient(uri);
  await client.connect();

  const db = client.db('comercial_db');
  cachedClient = client;
  cachedDb = db;
  return db;
}

app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/productos', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const productos = await db.collection('productos').find({}).sort({ _id: 1 }).toArray();

    return res.status(200).json({
      ok: true,
      total: productos.length,
      data: productos
    });
  } catch (error) {
    console.error('Error al consultar MongoDB:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'Error al conectar o consultar la base de datos comercial_db.',
      detalle: error.message
    });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
  });
}

module.exports = app;
