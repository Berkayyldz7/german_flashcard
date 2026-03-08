require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');

async function main() {
  const username = process.argv[2];
  const password = process.argv[3];

  if (!username) {
    console.error('Kullanim: npm run doctor-auth -- <username> [password]');
    process.exit(1);
  }

  const started = Date.now();
  await connectDB();
  console.log('db_connected_ms=', Date.now() - started);

  const t1 = Date.now();
  const user = await User.findOne({ username }).lean();
  console.log('find_user_ms=', Date.now() - t1);

  if (!user) {
    console.log('result=USER_NOT_FOUND');
    await mongoose.connection.close();
    process.exit(0);
  }

  const hasHash = typeof user.passwordHash === 'string' && user.passwordHash.length > 0;
  const hashLooksBcrypt = hasHash && /^\$2[aby]\$/.test(user.passwordHash);

  console.log(
    JSON.stringify(
      {
        result: 'USER_FOUND',
        username: user.username,
        role: user.role,
        hasPasswordHash: hasHash,
        hashLooksBcrypt,
        hashPrefix: hasHash ? user.passwordHash.slice(0, 4) : null,
      },
      null,
      2
    )
  );

  if (password && hasHash) {
    const t2 = Date.now();
    const ok = await bcrypt.compare(password, user.passwordHash);
    console.log('compare_ms=', Date.now() - t2);
    console.log('password_match=', ok);
  }

  await mongoose.connection.close();
}

main().catch(async (err) => {
  console.error('doctor_auth_error=', err.message || err);
  try {
    await mongoose.connection.close();
  } catch (_) {}
  process.exit(1);
});
