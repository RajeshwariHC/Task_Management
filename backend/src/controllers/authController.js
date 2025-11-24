const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../models');
const Joi = require('joi');
const crypto = require('crypto');                         
const { sendResetEmail } = require('../utils/emailer');   

const registerSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

exports.register = async (req, res, next) => {
  try {
    const { error } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { name, email, password } = req.body;
    const existing = await db.User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email already used' });

    const hash = await bcrypt.hash(password, 10);
    const user = await db.User.create({ name, email, password: hash });

    res.status(201).json({ message: 'User created', user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await db.User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });

    res.cookie('token', token, { httpOnly: true, secure: false, sameSite: 'lax' });
    res.json({ message: 'Logged in', token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { next(err); }
};


exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });

    const user = await db.User.findOne({ where: { email } });
    if (!user) {
      return res.json({ message: 'If that email exists you will receive reset instructions.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const hash = crypto.createHash('sha256').update(token).digest('hex');

    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    user.resetPasswordToken = hash;
    user.resetPasswordExpires = expires;
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;

    const logoUrl = 'sandbox:/mnt/data/9ee9c1f0-0662-47c7-a72a-922ced5b9c99.png';

    const html = `
      <p>You requested a password reset.</p>
      <p>Click <a href="${resetUrl}">this link</a> to reset your password. The link expires in 1 hour.</p>
      <img src="${logoUrl}" style="max-width:200px" />
    `;

    await sendResetEmail({
      to: user.email,
      subject: 'Password reset instructions',
      html,
      text: `Reset your password: ${resetUrl}`
    });

    res.json({ message: 'If that email exists you will receive reset instructions.' });
  } catch (err) { next(err); }
};


exports.verifyReset = async (req, res, next) => {
  try {
    const { token, email } = req.query;
    if (!token || !email) return res.status(400).json({ ok: false });

    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await db.User.findOne({ where: { email, resetPasswordToken: hash } });

    if (!user) return res.status(400).json({ ok: false });
    if (new Date() > new Date(user.resetPasswordExpires)) {
      return res.status(400).json({ ok: false, message: 'Token expired' });
    }

    return res.json({ ok: true });
  } catch (err) { next(err); }
};


exports.resetPassword = async (req, res, next) => {
  try {
    const { token, email, password } = req.body;
    if (!token || !email || !password) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await db.User.findOne({ where: { email, resetPasswordToken: hash } });

    if (!user) return res.status(400).json({ error: 'Invalid token or email' });

    if (new Date() > new Date(user.resetPasswordExpires)) {
      return res.status(400).json({ error: 'Token expired' });
    }

    const hashedPass = await bcrypt.hash(password, 10);
    user.password = hashedPass;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: 'Password has been reset' });
  } catch (err) { next(err); }
};