// backend/controllers/authController.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timeout`)), ms)
    ),
  ]);
}

function sign(user) {
  return jwt.sign(
    { uid: user._id, username: user.username, role: user.role }, // ← role dahil
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '7d' }
  );
}

exports.register = async (req, res) => {
  try {
    const { username, password, email } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'username ve password zorunlu' });

    const exists = await withTimeout(User.findOne({ username }), 10000, 'register.findUser');
    if (exists) return res.status(409).json({ error: 'username kullanılıyor' });

    const passwordHash = await withTimeout(bcrypt.hash(password, 10), 10000, 'register.hash');
    // Sistemde hiç admin yoksa ilk kayıt olan kullanıcı admin olur.
    const adminExists = await withTimeout(User.exists({ role: 'admin' }), 10000, 'register.adminExists');
    const role = adminExists ? 'user' : 'admin';
    const user = await withTimeout(
      User.create({ username, email, passwordHash, role }),
      10000,
      'register.create'
    );
    const token = sign(user);
    res.json({ token, user: { id: user._id, username: user.username, email: user.email, role: user.role } });
  } catch (e) {
    const msg = e.message || 'Register failed';
    if (msg.includes('timeout')) return res.status(504).json({ error: msg });
    res.status(500).json({ error: msg });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'username ve password zorunlu' });

    const user = await withTimeout(User.findOne({ username }), 10000, 'login.findUser');
    if (!user) return res.status(401).json({ error: 'Geçersiz bilgiler' });
    if (!user.passwordHash) {
      return res.status(400).json({ error: 'Kullanıcı kaydı hatalı: passwordHash eksik' });
    }

    const ok = await withTimeout(user.comparePassword(password), 10000, 'login.comparePassword');
    if (!ok) return res.status(401).json({ error: 'Geçersiz bilgiler' });

    const token = sign(user);
    res.json({ token, user: { id: user._id, username: user.username, email: user.email, role: user.role } });
  } catch (e) {
    const msg = e.message || 'Login failed';
    if (msg.includes('timeout')) return res.status(504).json({ error: msg });
    res.status(500).json({ error: msg });
  }
};

exports.me = async (req, res) => {
  const user = req.user; // middleware’den gelir
  res.json({ user });
};
