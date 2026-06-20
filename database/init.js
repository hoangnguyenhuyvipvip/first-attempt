const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'shop.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin','manager','cashier','barista')),
    phone TEXT,
    active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('do_uong','do_an')),
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category_id INTEGER NOT NULL,
    price REAL NOT NULL,
    image_url TEXT,
    active INTEGER DEFAULT 1,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    unit TEXT NOT NULL,
    quantity REAL DEFAULT 0,
    min_quantity REAL DEFAULT 0,
    cost_per_unit REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    ingredient_id INTEGER NOT NULL,
    quantity_needed REAL NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT NOT NULL,
    table_number INTEGER,
    staff_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'serving' CHECK(status IN ('serving','checked_out','deleted')),
    total REAL DEFAULT 0,
    note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    checked_out_at DATETIME,
    FOREIGN KEY (staff_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price REAL NOT NULL,
    subtotal REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS inventory_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ingredient_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('import','export')),
    quantity REAL NOT NULL,
    note TEXT,
    staff_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id),
    FOREIGN KEY (staff_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS shifts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER NOT NULL,
    shift_date DATE NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    note TEXT,
    FOREIGN KEY (staff_id) REFERENCES users(id)
  );
`);

// === SEED DATA ===

const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
if (userCount === 0) {
  const hash = bcrypt.hashSync('admin123', 10);
  const insertUser = db.prepare('INSERT INTO users (username, password_hash, full_name, role, phone) VALUES (?, ?, ?, ?, ?)');
  insertUser.run('admin', hash, 'Quản trị viên', 'admin', '0901234567');
  insertUser.run('quanly', bcrypt.hashSync('quanly123', 10), 'Nguyễn Văn Quản', 'manager', '0912345678');
  insertUser.run('thungan', bcrypt.hashSync('thungan123', 10), 'Trần Thị Thu', 'cashier', '0923456789');
  insertUser.run('barista1', bcrypt.hashSync('barista123', 10), 'Lê Văn Pha', 'barista', '0934567890');
  console.log('✓ Đã tạo tài khoản mẫu');
}

const catCount = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
if (catCount === 0) {
  const insertCat = db.prepare('INSERT INTO categories (name, type, sort_order) VALUES (?, ?, ?)');
  insertCat.run('Café truyền thống', 'do_uong', 1);
  insertCat.run('Nước ép trái cây', 'do_uong', 2);
  insertCat.run('Sữa chua', 'do_uong', 3);
  insertCat.run('Sinh tố', 'do_uong', 4);
  insertCat.run('Đồ ăn nhẹ', 'do_an', 5);
  console.log('✓ Đã tạo danh mục mẫu');
}

const prodCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
if (prodCount === 0) {
  const insertProd = db.prepare('INSERT INTO products (name, category_id, price) VALUES (?, ?, ?)');
  // Café truyền thống (cat 1)
  insertProd.run('Cà phê nâu đá', 1, 32000);
  insertProd.run('Cà phê đen đá', 1, 30000);
  insertProd.run('Cà phê nâu nóng', 1, 32000);
  insertProd.run('Cà phê đen nóng', 1, 30000);
  insertProd.run('Cà phê trứng', 1, 35000);
  insertProd.run('Cà phê bạc xỉu', 1, 35000);
  // Nước ép trái cây (cat 2)
  insertProd.run('Nước ép cà rốt', 2, 35000);
  insertProd.run('Nước ép cam', 2, 35000);
  insertProd.run('Nước ép táo', 2, 30000);
  insertProd.run('Nước ép dâu tây', 2, 30000);
  insertProd.run('Nước ép dưa', 2, 30000);
  insertProd.run('Nước chanh muối', 2, 20000);
  insertProd.run('Nước chanh leo', 2, 25000);
  insertProd.run('Nước ép lựu và chanh', 2, 25000);
  // Sữa chua (cat 3)
  insertProd.run('Sữa chua dâu', 3, 30000);
  insertProd.run('Sữa chua việt quất', 3, 35000);
  insertProd.run('Sữa chua đá', 3, 25000);
  // Sinh tố (cat 4)
  insertProd.run('Sinh tố bơ', 4, 35000);
  insertProd.run('Sinh tố xoài', 4, 30000);
  insertProd.run('Sinh tố dâu', 4, 30000);
  // Đồ ăn nhẹ (cat 5)
  insertProd.run('Bánh mì que', 5, 15000);
  insertProd.run('Bánh croissant', 5, 25000);
  console.log('✓ Đã tạo sản phẩm mẫu');
}

const ingCount = db.prepare('SELECT COUNT(*) as count FROM ingredients').get().count;
if (ingCount === 0) {
  const insertIng = db.prepare('INSERT INTO ingredients (name, unit, quantity, min_quantity, cost_per_unit) VALUES (?, ?, ?, ?, ?)');
  insertIng.run('Cà phê xay', 'gram', 5000, 500, 300);
  insertIng.run('Sữa đặc', 'ml', 10000, 1000, 40);
  insertIng.run('Đường', 'gram', 5000, 500, 20);
  insertIng.run('Đá viên', 'viên', 2000, 200, 5);
  insertIng.run('Sữa tươi', 'ml', 5000, 500, 30);
  insertIng.run('Cà rốt', 'gram', 3000, 300, 15);
  insertIng.run('Cam', 'quả', 100, 10, 5000);
  insertIng.run('Táo', 'quả', 80, 10, 8000);
  insertIng.run('Dâu tây', 'gram', 2000, 200, 100);
  insertIng.run('Bơ', 'quả', 50, 5, 15000);
  insertIng.run('Xoài', 'quả', 60, 5, 10000);
  insertIng.run('Chanh', 'quả', 100, 10, 2000);
  insertIng.run('Muối', 'gram', 1000, 100, 10);
  insertIng.run('Sữa chua', 'hộp', 100, 10, 5000);
  insertIng.run('Trứng gà', 'quả', 60, 10, 3000);
  insertIng.run('Dưa hấu', 'gram', 5000, 500, 10);
  insertIng.run('Chanh leo', 'quả', 50, 5, 3000);
  insertIng.run('Lựu', 'quả', 30, 3, 12000);
  insertIng.run('Bánh mì que', 'cái', 50, 5, 5000);
  insertIng.run('Bánh croissant', 'cái', 30, 3, 10000);
  console.log('✓ Đã tạo nguyên liệu mẫu');
}

const recipeCount = db.prepare('SELECT COUNT(*) as count FROM recipes').get().count;
if (recipeCount === 0) {
  const insertRecipe = db.prepare('INSERT INTO recipes (product_id, ingredient_id, quantity_needed) VALUES (?, ?, ?)');
  // Cà phê nâu đá: cà phê + sữa đặc + đá
  insertRecipe.run(1, 1, 20); // 20g cà phê
  insertRecipe.run(1, 2, 30); // 30ml sữa đặc
  insertRecipe.run(1, 4, 5);  // 5 viên đá
  // Cà phê đen đá: cà phê + đường + đá
  insertRecipe.run(2, 1, 20);
  insertRecipe.run(2, 3, 10);
  insertRecipe.run(2, 4, 5);
  // Cà phê nâu nóng
  insertRecipe.run(3, 1, 20);
  insertRecipe.run(3, 2, 30);
  // Cà phê đen nóng
  insertRecipe.run(4, 1, 20);
  insertRecipe.run(4, 3, 10);
  // Cà phê trứng
  insertRecipe.run(5, 1, 20);
  insertRecipe.run(5, 15, 1); // trứng gà
  insertRecipe.run(5, 2, 20);
  // Cà phê bạc xỉu
  insertRecipe.run(6, 1, 15);
  insertRecipe.run(6, 5, 60); // sữa tươi
  insertRecipe.run(6, 4, 5);
  // Nước ép cà rốt
  insertRecipe.run(7, 6, 200);
  insertRecipe.run(7, 4, 5);
  // Nước ép cam
  insertRecipe.run(8, 7, 3);
  insertRecipe.run(8, 4, 5);
  // Nước ép táo
  insertRecipe.run(9, 8, 2);
  insertRecipe.run(9, 4, 5);
  // Nước ép dâu tây
  insertRecipe.run(10, 9, 150);
  insertRecipe.run(10, 4, 5);
  // Nước chanh muối
  insertRecipe.run(12, 12, 2);
  insertRecipe.run(12, 13, 5);
  insertRecipe.run(12, 4, 5);
  // Sinh tố bơ
  insertRecipe.run(18, 10, 1);
  insertRecipe.run(18, 5, 100);
  insertRecipe.run(18, 2, 20);
  insertRecipe.run(18, 4, 5);
  // Sinh tố xoài
  insertRecipe.run(19, 11, 1);
  insertRecipe.run(19, 5, 80);
  insertRecipe.run(19, 4, 5);
  console.log('✓ Đã tạo công thức pha chế mẫu');
}

console.log('\n✅ Khởi tạo database thành công!');
console.log('📁 Database: ' + dbPath);
console.log('\n👤 Tài khoản đăng nhập:');
console.log('   Admin:   admin / admin123');
console.log('   Quản lý: quanly / quanly123');
console.log('   Thu ngân: thungan / thungan123');
console.log('   Barista: barista1 / barista123');

db.close();
