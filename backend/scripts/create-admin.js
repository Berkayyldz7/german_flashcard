require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');

async function run() {
  const username = process.argv[2];
  const password = process.argv[3];
  const email = process.argv[4] || undefined;

  if (!username || !password) {
    console.error('Kullanim: npm run create-admin -- <username> <password> [email]');
    process.exit(1);
  }

  await connectDB();
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await User.findOneAndUpdate(
    { username },
    { $set: { username, email, passwordHash, role: 'admin' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`Admin hazir: ${user.username} (${user.role})`);
  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error(err.message || err);
  try { await mongoose.connection.close(); } catch (_) {}
  process.exit(1);
});
