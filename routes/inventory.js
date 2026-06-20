const express = require('express');
const db = require('../database/db');
const { requireLogin, requireRole } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const ingredients = db.prepare('SELECT * FROM ingredients ORDER BY name').all();
  res.render('inventory', { title: 'Quản lý Kho', ingredients });
});

router.post('/add', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const { name, unit, quantity, min_quantity, cost_per_unit } = req.body;
  db.prepare('INSERT INTO ingredients (name, unit, quantity, min_quantity, cost_per_unit) VALUES (?, ?, ?, ?, ?)')
    .run(name, unit, quantity || 0, min_quantity || 0, cost_per_unit || 0);
  res.redirect('/inventory');
});

router.post('/:id/import', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const { quantity, note } = req.body;
  const qty = parseFloat(quantity);
  if (!qty || qty <= 0) return res.status(400).json({ error: 'Số lượng không hợp lệ' });

  db.prepare('UPDATE ingredients SET quantity = quantity + ? WHERE id = ?').run(qty, req.params.id);
  db.prepare('INSERT INTO inventory_logs (ingredient_id, type, quantity, note, staff_id) VALUES (?, ?, ?, ?, ?)')
    .run(req.params.id, 'import', qty, note || 'Nhập kho', req.session.user.id);

  res.json({ success: true });
});

router.post('/:id/update', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const { name, unit, min_quantity, cost_per_unit } = req.body;
  db.prepare('UPDATE ingredients SET name = ?, unit = ?, min_quantity = ?, cost_per_unit = ? WHERE id = ?')
    .run(name, unit, min_quantity || 0, cost_per_unit || 0, req.params.id);
  res.redirect('/inventory');
});

router.delete('/:id', requireLogin, requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM ingredients WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

router.get('/logs', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const logs = db.prepare(`
    SELECT il.*, i.name as ingredient_name, i.unit, u.full_name as staff_name
    FROM inventory_logs il
    JOIN ingredients i ON il.ingredient_id = i.id
    JOIN users u ON il.staff_id = u.id
    ORDER BY il.created_at DESC LIMIT 100
  `).all();
  res.json(logs);
});

module.exports = router;
