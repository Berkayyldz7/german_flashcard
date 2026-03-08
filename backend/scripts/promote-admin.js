require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function run() {
  const username = process.argv[2];
  if (!username) {
    console.error('Kullanim: npm run make-admin -- <username>');
    process.exit(1);
  }

  await connectDB();
  const user = await User.findOneAndUpdate(
    { username },
    { $set: { role: 'admin' } },
    { new: true }
  );

  if (!user) {
    console.error(`Kullanici bulunamadi: ${username}`);
    process.exit(1);
  }

  console.log(`Admin yapildi: ${user.username}`);
  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error(err);
  try {
    await mongoose.connection.close();
  } catch (_) {}
  process.exit(1);
});
