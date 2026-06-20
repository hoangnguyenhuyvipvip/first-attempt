const express = require('express');
const db = require('../database/db');
const { requireLogin } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireLogin, (req, res) => {
  const today = new Date().toISOString().split('T')[0];

  const sales = db.prepare(`
    SELECT COALESCE(SUM(total), 0) as total
    FROM orders WHERE status = 'checked_out' AND DATE(checked_out_at) = ?
  `).get(today);

  const orderStats = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN status = 'checked_out' THEN 1 ELSE 0 END), 0) as checked_out,
      COALESCE(SUM(CASE WHEN status = 'serving' THEN 1 ELSE 0 END), 0) as serving,
      COALESCE(SUM(CASE WHEN status = 'deleted' THEN 1 ELSE 0 END), 0) as deleted
    FROM orders WHERE DATE(created_at) = ?
  `).get(today);

  const checkedOutTotal = db.prepare(`
    SELECT COALESCE(SUM(total), 0) as total
    FROM orders WHERE status = 'checked_out' AND DATE(checked_out_at) = ?
  `).get(today);

  const servingTotal = db.prepare(`
    SELECT COALESCE(SUM(total), 0) as total
    FROM orders WHERE status = 'serving' AND DATE(created_at) = ?
  `).get(today);

  const deletedTotal = db.prepare(`
    SELECT COALESCE(SUM(total), 0) as total
    FROM orders WHERE status = 'deleted' AND DATE(created_at) = ?
  `).get(today);

  const estimatedSales = checkedOutTotal.total + servingTotal.total;

  const customerCount = db.prepare(`
    SELECT COUNT(DISTINCT id) as count FROM orders
    WHERE DATE(created_at) = ? AND status != 'deleted'
  `).get(today);

  const lowStock = db.prepare(`
    SELECT * FROM ingredients WHERE quantity <= min_quantity ORDER BY quantity ASC LIMIT 5
  `).all();

  const salesByDate = db.prepare(`
    SELECT DATE(checked_out_at) as date, SUM(total) as total
    FROM orders WHERE status = 'checked_out'
      AND checked_out_at >= DATE('now', '-30 days')
    GROUP BY DATE(checked_out_at)
    ORDER BY date
  `).all();

  res.render('dashboard', {
    title: 'Tổng quan',
    sales: sales.total,
    orderStats,
    checkedOutTotal: checkedOutTotal.total,
    servingTotal: servingTotal.total,
    deletedTotal: deletedTotal.total,
    estimatedSales,
    customerCount: customerCount.count,
    lowStock,
    salesByDate
  });
});

module.exports = router;
