const express = require('express');
const db = require('../database/db');
const { requireLogin, requireRole } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const products = db.prepare(`
    SELECT p.*, c.name as category_name
    FROM products p JOIN categories c ON p.category_id = c.id
    WHERE p.active = 1 ORDER BY c.sort_order, p.name
  `).all();

  const ingredients = db.prepare('SELECT * FROM ingredients ORDER BY name').all();
  const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order').all();

  const recipes = db.prepare(`
    SELECT r.*, i.name as ingredient_name, i.unit, i.cost_per_unit
    FROM recipes r JOIN ingredients i ON r.ingredient_id = i.id
    ORDER BY r.product_id
  `).all();

  const recipeMap = {};
  for (const r of recipes) {
    if (!recipeMap[r.product_id]) recipeMap[r.product_id] = [];
    recipeMap[r.product_id].push(r);
  }

  for (const p of products) {
    p.recipes = recipeMap[p.id] || [];
    p.cost = p.recipes.reduce((sum, r) => sum + r.quantity_needed * r.cost_per_unit, 0);
    p.profit = p.price - p.cost;
  }

  res.render('recipes', { title: 'Công thức', products, ingredients, categories });
});

router.post('/product/add', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const { name, category_id, price } = req.body;
  db.prepare('INSERT INTO products (name, category_id, price) VALUES (?, ?, ?)').run(name, category_id, price);
  res.redirect('/recipes');
});

router.post('/product/:id/update', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const { name, category_id, price, active } = req.body;
  db.prepare('UPDATE products SET name = ?, category_id = ?, price = ?, active = ? WHERE id = ?')
    .run(name, category_id, price, active ? 1 : 0, req.params.id);
  res.redirect('/recipes');
});

router.post('/:productId/ingredients', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  const { ingredient_id, quantity_needed } = req.body;
  const existing = db.prepare('SELECT id FROM recipes WHERE product_id = ? AND ingredient_id = ?')
    .get(req.params.productId, ingredient_id);
  if (existing) {
    db.prepare('UPDATE recipes SET quantity_needed = ? WHERE id = ?').run(quantity_needed, existing.id);
  } else {
    db.prepare('INSERT INTO recipes (product_id, ingredient_id, quantity_needed) VALUES (?, ?, ?)')
      .run(req.params.productId, ingredient_id, quantity_needed);
  }
  res.json({ success: true });
});

router.delete('/:productId/ingredients/:ingredientId', requireLogin, requireRole('admin', 'manager'), (req, res) => {
  db.prepare('DELETE FROM recipes WHERE product_id = ? AND ingredient_id = ?')
    .run(req.params.productId, req.params.ingredientId);
  res.json({ success: true });
});

router.post('/category/add', requireLogin, requireRole('admin'), (req, res) => {
  const { name, type } = req.body;
  const maxOrder = db.prepare('SELECT MAX(sort_order) as max FROM categories').get();
  db.prepare('INSERT INTO categories (name, type, sort_order) VALUES (?, ?, ?)')
    .run(name, type, (maxOrder.max || 0) + 1);
  res.redirect('/recipes');
});

module.exports = router;
