const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const cardRoutes = require('./routes/cardRoutes');
const authRoutes = require('./routes/authRoutes');



dotenv.config();

const app = express();
app.use(cors());

app.use(express.json());

app.use('/api/cards', cardRoutes);

app.get('/', (req, res) => res.send('Backend API çalışıyor 🚀'));
app.use('/api/auth', authRoutes);

app.get('/healthz', (req, res) => {
  if (mongoose.connection.readyState === 1) {
    return res.type('text').send('ok');
  }
  return res.status(503).type('text').send('db-not-ready');
});

const PORT = process.env.PORT || 5001;
async function start() {
  await connectDB();
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
}

start().catch((err) => {
  console.error('❌ Server start failed', err.message || err);
  process.exit(1);
});
