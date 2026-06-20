# Coffee Shop Management - Quản lý Quán Cà Phê

Website quản lý quán cà phê với các tính năng: bán hàng (POS), quản lý kho, công thức pha chế, nhân viên, và báo cáo doanh thu.

## Tính năng

- **Bán hàng (POS):** Giao diện bán hàng trực quan, chọn sản phẩm, thanh toán nhanh
- **Quản lý kho:** Theo dõi nguyên liệu, nhập kho, cảnh báo hết hàng
- **Công thức pha chế:** Định lượng nguyên liệu, tính giá vốn và lợi nhuận
- **Nhân viên:** Quản lý tài khoản, phân quyền, xếp ca làm việc
- **Báo cáo:** Biểu đồ doanh thu, top sản phẩm bán chạy
- **Dashboard:** Tổng quan doanh thu, đơn hàng, cảnh báo kho

## Yêu cầu hệ thống

- Node.js 18+
- npm

## Cài đặt và chạy

### 1. Clone dự án

```bash
git clone https://github.com/<username>/coffee-shop-management.git
cd coffee-shop-management
```

### 2. Cài đặt thư viện

```bash
npm install
```

### 3. Cấu hình

Sao chép file `.env.example` thành `.env` và thay đổi `SESSION_SECRET`:

```bash
cp .env.example .env
```

### 4. Khởi tạo database

```bash
npm run init-db
```

### 5. Chạy ứng dụng

```bash
npm start
```

Mở trình duyệt tại: http://localhost:3000

### Chế độ phát triển (tự restart khi sửa code)

```bash
npm run dev
```

## Tài khoản đăng nhập mặc định

| Vai trò | Tài khoản | Mật khẩu |
|---------|-----------|----------|
| Quản trị | admin | admin123 |
| Quản lý | quanly | quanly123 |
| Thu ngân | thungan | thungan123 |
| Barista | barista1 | barista123 |

## Phân quyền

| Tính năng | Admin | Quản lý | Thu ngân | Barista |
|-----------|-------|---------|----------|---------|
| Dashboard | x | x | x | x |
| Bán hàng | x | x | x | x |
| Quản lý kho | x | x | | |
| Công thức | x | x | | |
| Nhân viên | x | x | | |
| Báo cáo | x | x | | |
| Thêm/xóa nhân viên | x | | | |

## Deploy lên Hostinger VPS

### Bước 1: Mua VPS

Vào [hostinger.vn](https://hostinger.vn), chọn gói **VPS KVM 1** (hoặc cao hơn). Chọn hệ điều hành **Ubuntu 22.04**.

### Bước 2: Kết nối SSH

```bash
ssh root@<dia-chi-ip-vps>
```

### Bước 3: Cài đặt Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Bước 4: Cài đặt PM2 (quản lý process)

```bash
sudo npm install -g pm2
```

### Bước 5: Clone và cài đặt dự án

```bash
cd /var/www
git clone https://github.com/<username>/coffee-shop-management.git
cd coffee-shop-management
npm install
cp .env.example .env
nano .env  # Sửa SESSION_SECRET
npm run init-db
```

### Bước 6: Chạy ứng dụng với PM2

```bash
pm2 start server.js --name coffee-shop
pm2 save
pm2 startup
```

### Bước 7: Cài Nginx (reverse proxy)

```bash
sudo apt install nginx -y
```

Tạo file cấu hình:

```bash
sudo nano /etc/nginx/sites-available/coffee-shop
```

Nội dung:

```nginx
server {
    listen 80;
    server_name ten-mien-cua-ban.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Kích hoạt:

```bash
sudo ln -s /etc/nginx/sites-available/coffee-shop /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Bước 8: Cài SSL miễn phí (tùy chọn)

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d ten-mien-cua-ban.com
```

### Cập nhật code mới

```bash
cd /var/www/coffee-shop-management
git pull
npm install
pm2 restart coffee-shop
```

## Công nghệ sử dụng

- **Backend:** Node.js, Express.js
- **Database:** SQLite (better-sqlite3)
- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Charts:** Chart.js
- **Template Engine:** EJS
