const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const { requireLogin, requireRole } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const staff = db.prepare('SELECT id, username, full_name, role, phone, active, created_at FROM users ORDER BY created_at DESC').all();
  const shifts = db.prepare(`
    SELECT s.*, u.full_name as staff_name
    FROM shifts s JOIN users u ON s.staff_id = u.id
    WHERE s.shift_date >= DATE('now', '-7 days')
    ORDER BY s.shift_date DESC, s.start_time
  `).all();
  res.render('staff', { title: 'Nhân viên', staff, shifts });
});

router.post('/add', requireLogin, requireRole('admin'), (req, res) => {
  const { username, password, full_name, role, phone } = req.body;
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) {
    return res.redirect('/staff?error=username_exists');
  }
  const hash = bcrypt.hashSync(password, 10);
  db.prepare('INSERT INTO users (username, password_hash, full_name, role, phone) VALUES (?, ?, ?, ?, ?)')
    .run(username, hash, full_name, role, phone || null);
  res.redirect('/staff');
});

router.post('/:id/update', requireLogin, requireRole('admin'), (req, res) => {
  const { full_name, role, phone, active } = req.body;
  db.prepare('UPDATE users SET full_name = ?, role = ?, phone = ?, active = ? WHERE id = ?')
    .run(full_name, role, phone, active ? 1 : 0, req.params.id);
  res.redirect('/staff');
});

router.post('/:id/reset-password', requireLogin, requireRole('admin'), (req, res) => {
  const { password } = req.body;
  const hash = bcrypt.hashSync(password, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.params.id);
  res.json({ success: true });
});

router.post('/shifts/add', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const { staff_id, shift_date, start_time, end_time, note } = req.body;
  db.prepare('INSERT INTO shifts (staff_id, shift_date, start_time, end_time, note) VALUES (?, ?, ?, ?, ?)')
    .run(staff_id, shift_date, start_time, end_time, note || null);
  res.redirect('/staff');
});

router.delete('/shifts/:id', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  db.prepare('DELETE FROM shifts WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
