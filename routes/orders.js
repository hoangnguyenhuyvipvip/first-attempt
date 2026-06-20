const express = require('express');
const db = require('../database/db');
const { requireLogin, requireRole } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireLogin, (req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order').all();
  const products = db.prepare('SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.active = 1 ORDER BY c.sort_order, p.name').all();

  const servingOrders = db.prepare(`
    SELECT o.*, u.full_name as staff_name
    FROM orders o JOIN users u ON o.staff_id = u.id
    WHERE o.status = 'serving' ORDER BY o.created_at DESC
  `).all();

  res.render('pos', {
    title: 'Bán hàng',
    categories,
    products,
    servingOrders
  });
});

router.post('/create', requireLogin, (req, res) => {
  const { table_number, items } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Đơn hàng trống' });
  }

  const orderNum = 'DH' + Date.now().toString().slice(-8);
  let total = 0;
  for (const item of items) {
    total += item.quantity * item.price;
  }

  const result = db.prepare(`
    INSERT INTO orders (order_number, table_number, staff_id, status, total)
    VALUES (?, ?, ?, 'serving', ?)
  `).run(orderNum, table_number || null, req.session.user.id, total);

  const orderId = result.lastInsertRowid;
  const insertItem = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)');

  for (const item of items) {
    insertItem.run(orderId, item.product_id, item.quantity, item.price, item.quantity * item.price);
  }

  res.json({ success: true, order_id: orderId, order_number: orderNum });
});

router.post('/:id/checkout', requireLogin, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND status = ?').get(req.params.id, 'serving');
  if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });

  const items = db.prepare(`
    SELECT oi.*, p.name as product_name FROM order_items oi
    JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = ?
  `).all(order.id);

  const deductIngredient = db.prepare('UPDATE ingredients SET quantity = quantity - ? WHERE id = ?');
  const insertLog = db.prepare('INSERT INTO inventory_logs (ingredient_id, type, quantity, note, staff_id) VALUES (?, ?, ?, ?, ?)');

  for (const item of items) {
    const recipes = db.prepare('SELECT * FROM recipes WHERE product_id = ?').all(item.product_id);
    for (const recipe of recipes) {
      const totalNeeded = recipe.quantity_needed * item.quantity;
      deductIngredient.run(totalNeeded, recipe.ingredient_id);
      insertLog.run(recipe.ingredient_id, 'export', totalNeeded, `Đơn ${order.order_number} - ${item.product_name}`, req.session.user.id);
    }
  }

  db.prepare('UPDATE orders SET status = ?, checked_out_at = CURRENT_TIMESTAMP WHERE id = ?').run('checked_out', order.id);
  res.json({ success: true });
});

router.post('/:id/delete', requireLogin, (req, res) => {
  db.prepare('UPDATE orders SET status = ? WHERE id = ? AND status = ?').run('deleted', req.params.id, 'serving');
  res.json({ success: true });
});

router.get('/:id/items', requireLogin, (req, res) => {
  const items = db.prepare(`
    SELECT oi.*, p.name as product_name FROM order_items oi
    JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?
  `).all(req.params.id);
  res.json(items);
});

module.exports = router;
