const express = require('express');
const db = require('../database/db');
const { requireLogin, requireRole } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  res.render('reports', { title: 'Báo cáo' });
});

router.get('/api/sales', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const { from, to, period } = req.query;
  let groupBy = 'DATE(checked_out_at)';
  if (period === 'month') groupBy = "strftime('%Y-%m', checked_out_at)";
  if (period === 'week') groupBy = "strftime('%Y-W%W', checked_out_at)";

  let query = `
    SELECT ${groupBy} as label, SUM(total) as total, COUNT(*) as count
    FROM orders WHERE status = 'checked_out'
  `;
  const params = [];
  if (from) { query += ' AND DATE(checked_out_at) >= ?'; params.push(from); }
  if (to) { query += ' AND DATE(checked_out_at) <= ?'; params.push(to); }
  query += ` GROUP BY ${groupBy} ORDER BY label`;

  const data = db.prepare(query).all(...params);
  res.json(data);
});

router.get('/api/top-products', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const { from, to } = req.query;
  let query = `
    SELECT p.name, SUM(oi.quantity) as total_qty, SUM(oi.subtotal) as total_revenue
    FROM order_items oi
    JOIN products p ON oi.product_id = p.id
    JOIN orders o ON oi.order_id = o.id
    WHERE o.status = 'checked_out'
  `;
  const params = [];
  if (from) { query += ' AND DATE(o.checked_out_at) >= ?'; params.push(from); }
  if (to) { query += ' AND DATE(o.checked_out_at) <= ?'; params.push(to); }
  query += ' GROUP BY p.id ORDER BY total_qty DESC LIMIT 10';

  const data = db.prepare(query).all(...params);
  res.json(data);
});

router.get('/api/summary', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const { from, to } = req.query;
  let whereClause = "status = 'checked_out'";
  const params = [];
  if (from) { whereClause += ' AND DATE(checked_out_at) >= ?'; params.push(from); }
  if (to) { whereClause += ' AND DATE(checked_out_at) <= ?'; params.push(to); }

  const summary = db.prepare(`
    SELECT
      COALESCE(SUM(total), 0) as total_revenue,
      COUNT(*) as total_orders,
      COALESCE(AVG(total), 0) as avg_order
    FROM orders WHERE ${whereClause}
  `).get(...params);

  res.json(summary);
});

module.exports = router;
