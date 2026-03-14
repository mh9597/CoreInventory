const bcrypt = require('bcryptjs');
const db = require('../db/database');
const { sign } = require('../utils/jwt');
const { generateOTP, otpExpiry } = require('../utils/otp');

const signup = (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, error: 'Name, email and password required' });
    if (password.length < 8) return res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });
    const hash = bcrypt.hashSync(password, 12);
    const validRole = ['inventory_manager', 'warehouse_staff'].includes(role) ? role : 'warehouse_staff';
    const result = db.prepare(`INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)`).run(name, email, hash, validRole);
    const user = { id: result.lastInsertRowid, name, email, role: validRole };
    const token = sign({ id: user.id, name: user.name, email: user.email, role: user.role });
    res.status(201).json({ success: true, data: { token, user } });
  } catch (err) { next(err); }
};

const login = (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, error: 'Email and password required' });
    const user = db.prepare(`SELECT * FROM users WHERE email = ?`).get(email);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // If 2FA is enabled, issue a short-lived pre-auth token
    if (user.totp_enabled) {
      const preAuthToken = sign(
        { id: user.id, email: user.email, purpose: 'pre_auth' },
        '5m'
      );
      return res.json({
        success: true,
        data: {
          requires_2fa: true,
          pre_auth_token: preAuthToken,
          user: { id: user.id, name: user.name, email: user.email, role: user.role },
        },
      });
    }

    // Normal login — no 2FA
    const token = sign({ id: user.id, name: user.name, email: user.email, role: user.role });
    res.json({ success: true, data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
  } catch (err) { next(err); }
};

const me = (req, res) => {
  const user = db.prepare(`SELECT id, name, email, role, created_at FROM users WHERE id = ?`).get(req.user.id);
  res.json({ success: true, data: user });
};

const forgotPassword = (req, res, next) => {
  try {
    const { email } = req.body;
    const user = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
    if (!user) return res.status(404).json({ success: false, error: 'Email not found' });
    const otp = generateOTP();
    const expires = otpExpiry();
    db.prepare(`UPDATE users SET otp = ?, otp_expires_at = ? WHERE email = ?`).run(otp, expires, email);
    res.json({ success: true, message: 'OTP generated', otp });
  } catch (err) { next(err); }
};

const verifyOtp = (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const user = db.prepare(`SELECT * FROM users WHERE email = ?`).get(email);
    if (!user || user.otp !== otp) return res.status(400).json({ success: false, error: 'Invalid OTP' });
    if (new Date(user.otp_expires_at) < new Date()) return res.status(400).json({ success: false, error: 'OTP expired' });
    const reset_token = sign({ id: user.id, purpose: 'reset' }, '15m');
    res.json({ success: true, data: { reset_token } });
  } catch (err) { next(err); }
};

const resetPassword = (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 8) return res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });
    if (req.user.purpose !== 'reset') return res.status(403).json({ success: false, error: 'Invalid token purpose' });
    const hash = bcrypt.hashSync(password, 12);
    db.prepare(`UPDATE users SET password_hash = ?, otp = NULL, otp_expires_at = NULL WHERE id = ?`).run(hash, req.user.id);
    res.json({ success: true, message: 'Password updated' });
  } catch (err) { next(err); }
};

module.exports = { signup, login, me, forgotPassword, verifyOtp, resetPassword };
