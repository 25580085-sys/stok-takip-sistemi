require('dotenv').config();
const express = require('express');
const path = require('node:path');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const client = new MongoClient(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017', {
  serverSelectionTimeoutMS: 5000
});
const products = client.db('stok_takip').collection('urunler');

function productFrom(body) {
  const { ad, kod, kategori, adet } = body || {};
  const validText = value => typeof value === 'string' && value.trim() && value.length <= 100;

  if (![ad, kod, kategori].every(validText) || !Number.isSafeInteger(adet) || adet < 0) {
    throw Object.assign(new Error('Ürün adı, kodu, kategori ve geçerli bir stok adedi girin.'), { status: 400 });
  }

  return { ad: ad.trim(), kod: kod.trim().toUpperCase(), kategori: kategori.trim(), adet };
}

function productId(value) {
  if (!/^[a-f0-9]{24}$/i.test(value)) {
    throw Object.assign(new Error('Geçersiz ürün kimliği.'), { status: 400 });
  }

  return new ObjectId(value);
}

const route = handler => (req, res, next) => handler(req, res).catch(next);

app.get('/api/urunler', route(async (req, res) => {
  res.json(await products.find().sort({ ad: 1, kod: 1 }).toArray());
}));

app.post('/api/urunler', route(async (req, res) => {
  const product = productFrom(req.body);
  const { insertedId } = await products.insertOne(product);
  res.status(201).json({ ...product, _id: insertedId });
}));

app.put('/api/urunler/:id', route(async (req, res) => {
  const filter = { _id: productId(req.params.id) };
  const { matchedCount } = await products.updateOne(filter, { $set: productFrom(req.body) });

  if (!matchedCount) return res.status(404).json({ mesaj: 'Ürün bulunamadı.' });
  res.json({ mesaj: 'Ürün güncellendi.' });
}));

app.delete('/api/urunler/:id', route(async (req, res) => {
  const { deletedCount } = await products.deleteOne({ _id: productId(req.params.id) });

  if (!deletedCount) return res.status(404).json({ mesaj: 'Ürün bulunamadı.' });
  res.json({ mesaj: 'Ürün silindi.' });
}));

app.use((error, req, res, next) => {
  if (error.code === 11000) return res.status(409).json({ mesaj: 'Bu ürün kodu zaten kullanılıyor.' });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ mesaj: 'Geçersiz JSON.' });
  res.status(error.status || 500).json({ mesaj: error.status ? error.message : 'Sunucu hatası.' });
});

async function start() {
  await client.connect();
  await products.createIndex({ kod: 1 }, { unique: true });
  const port = Number(process.env.PORT || 3000);
  app.listen(port, '127.0.0.1', () => console.log('Stok Takip Sistemi http://localhost:' + port));
}

start().catch(async error => {
  console.error('MongoDB bağlantısını ve hizmetin açık olduğunu kontrol edin.', error.name);
  await client.close();
  process.exitCode = 1;
});
