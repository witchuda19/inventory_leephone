# ระบบจัดการสินค้าคงคลัง (Inventory Management System)

## 📋 ภาพรวมโครงการ

ระบบจัดการสินค้าคงคลังแบบครบวงจร ออกแบบมาเพื่อช่วยจัดการสินค้า ขาย และคำนวณความต้องการสินค้าที่เหมาะสม (EOQ) สำหรับธุรกิจเกษตร

### ✨ คุณสมบัติหลัก
- 📦 **จัดการสินค้า** - เพิ่ม แก้ไข ลบ สินค้าพร้อมรูปภาพและข้อมูล
- 💳 **ระบบ POS** - ขายสินค้าแบบแยกล็อต FIFO พร้อมพิมพ์บิล
- 📊 **คำนวณ EOQ** - วิเคราะห์ปริมาณการสั่งซื้อที่เหมาะสม
- 👥 **จัดการผู้ใช้** - ระบบบทบาท (Admin, Staff)
- 🔄 **ติดตามสต็อก** - บันทึกการเพิ่ม ลด การคืนสินค้า

---

## 🛠️ ส่วนประกอบเทคนิค

### Backend (Laravel 11)
- **Framework:** Laravel 11
- **Database:** MySQL
- **Authentication:** Laravel Sanctum + Email Verification
- **API:** RESTful API พร้อม CORS
- **Routing:** Route groups ด้วย middleware

### Frontend (React + Inertia)
- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **State Management:** React Hooks (useState, useEffect)
- **HTTP Client:** Fetch API + Route Helper
- **Charts:** Recharts สำหรับกราฟ EOQ

### Database Tables หลัก
```
users                  - ข้อมูลผู้ใช้ระบบ
categories             - หมวดหมู่สินค้า
products               - สินค้า (SKU, ชื่อ, ราคา, รูปภาพ)
stock_movements        - บันทึกการเปลี่ยนแปลงสต็อก
sales                  - บิลขาย
sale_items             - รายการสินค้าในแต่ละบิล
receipts               - ใบเสร็จ
return_items           - สินค้าคืน
eoq_calculations       - ผลการคำนวณ EOQ
customer_credits       - บัญชีลูกค้า
stock_lot_instances    - ล็อตสินค้า (FIFO tracking)
```

---

## 🚀 วิธีเริ่มต้นใช้งาน

### ข้อกำหนดเบื้องต้น
- PHP 8.2+
- Composer
- Node.js 18+
- npm หรือ yarn
- MySQL 8.0+

### ขั้นตอนการติดตั้ง

#### 1. Clone Repository
```bash
git clone <repository-url>
cd inventory-management
```

#### 2. ติดตั้ง Dependencies
```bash
# Backend dependencies
composer install

# Frontend dependencies
npm install
```

#### 3. ตั้งค่าไฟล์ Environment
```bash
cp .env.example .env
php artisan key:generate
```

**แก้ไข `.env`:**
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=inventory_management
DB_USERNAME=root
DB_PASSWORD=
```

#### 4. สร้างฐานข้อมูล
```bash
mysql -u root -p -e "CREATE DATABASE inventory_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

#### 5. รัน Migration
```bash
php artisan migrate
php artisan db:seed
```

#### 6. สร้าง Storage Symlink
```bash
php artisan storage:link
```

#### 7. Build Frontend
```bash
npm run build
```

#### 8. เริ่มเซิร์ฟเวอร์
```bash
php artisan serve
```

เข้าเว็บที่ `http://localhost:8000`

---

## 📝 วิธีปรับปรุงแก้ไข

### โครงสร้างโครงการ
```
inventory-management/
├── app/
│   ├── Http/Controllers/     - Controllers สำหรับแต่ละหมวดจัดการ
│   ├── Models/               - Eloquent Models
│   ├── Services/             - Business Logic
│   └── Console/Commands/     - Artisan Commands
├── resources/
│   ├── js/
│   │   ├── Pages/            - React Pages (Admin, POS, Dashboard)
│   │   └── Components/       - React Components (Modal, Form, etc.)
│   ├── css/                  - Styling
│   └── views/                - Blade Templates
├── routes/
│   ├── web.php               - Web Routes
│   ├── api.php               - API Routes
│   └── auth.php              - Authentication Routes
├── database/
│   ├── migrations/           - Database Migrations
│   ├── seeders/              - Database Seeds
│   └── database.sqlite       - SQLite (development)
├── config/                   - Configuration Files
├── storage/                  - File Storage
└── public/                   - Public Assets
```

### ขั้นตอนการแก้ไขทั่วไป

#### 1️⃣ แก้ไขแบบฟอร์ม / Component React
```bash
# ไฟล์ที่เกี่ยวข้อง
resources/js/Pages/Admin/Products/Index.jsx
resources/js/Components/ProductForm.jsx

# Build และ refresh
npm run build
# Refresh browser (F5)
```

#### 2️⃣ แก้ไข Backend Logic / Controller
```bash
# ไฟล์ที่เกี่ยวข้อง
app/Http/Controllers/Admin/ProductController.php

# Test ด้วย artisan (optional)
php artisan tinker

# Restart server ไม่ต้อง (Hot reload)
```

#### 3️⃣ เพิ่ม Database Field
```bash
# สร้าง Migration
php artisan make:migration add_field_to_products_table

# แก้ไขไฟล์ migration
database/migrations/YYYY_MM_DD_XXXXXX_add_field_to_products_table.php

# รัน migration
php artisan migrate

# Update Model
app/Models/Product.php
// เพิ่ม $fillable หรือ $casts
```

#### 4️⃣ เพิ่ม Route ใหม่
```bash
# แก้ไข routes/web.php หรือ routes/api.php
Route::post('products', [ProductController::class, 'store'])->name('products.store');

# สร้าง Controller Method
public function store(StoreProductRequest $request) { ... }
```

#### 5️⃣ แก้ไข Styling (Tailwind)
```bash
# ไฟล์ที่เกี่ยวข้อง
resources/css/app.css

# ระบบ Tailwind จะ auto-compile
npm run dev  # Development mode with watch
```

### ⚙️ คำสั่งที่ใช้บ่อย

```bash
# Development Server
php artisan serve

# Frontend Build
npm run build          # Production build
npm run dev            # Development with watch

# Database
php artisan migrate    # รัน migrations
php artisan migrate:rollback  # ยกเลิก migration ล่าสุด
php artisan db:seed    # รัน seeders

# Cache
php artisan cache:clear     # ล้าง cache
php artisan view:clear      # ล้าง view cache
php artisan config:cache    # Cache config

# Tinker (Interactive Shell)
php artisan tinker     # Test code แบบ interactive

# Generate Keys
php artisan key:generate           # Generate APP_KEY
php artisan jwt:secret             # Generate JWT Secret (if using)
```

---

## 🔐 ความปลอดภัย

### Authentication
- ✅ Email Verification บังคับ
- ✅ CSRF Token Protection
- ✅ Sanctum API Tokens
- ✅ Role-based Access Control (Admin/Staff)

### Best Practices
- 🔒 ไม่ commit `.env` ลงใน Git
- 🔒 ใช้ Environment Variables สำหรับ sensitive data
- 🔒 Validate ข้อมูล input ทั้ง frontend และ backend
- 🔒 ใช้ HTTPS ใน production

---

## 🧪 การทดสอบ

### Unit Tests
```bash
php artisan test                    # รันทดสอบทั้งหมด
php artisan test --filter=ProductTest  # ทดสอบเฉพาะ class
```

### Feature Tests
```bash
php artisan test --filter=ProductFeatureTest
```

---

## 📱 หน้าสำคัญ

### Admin Pages
| หน้า | URL | ฟังก์ชัน |
|------|-----|----------|
| Dashboard | `/admin/dashboard` | สรุปข้อมูล |
| Products | `/admin/products` | จัดการสินค้า |
| Categories | `/admin/categories` | จัดการหมวดหมู่ |
| Users | `/admin/users` | จัดการผู้ใช้ |
| EOQ Calculator | `/admin/calculator` | คำนวณ EOQ |
| EOQ Dashboard | `/admin/eoq-dashboard` | ดูผลลัพธ์ EOQ |
| Reports | `/admin/reports/*` | รายงาน |

### POS Pages
| หน้า | URL | ฟังก์ชัน |
|------|-----|----------|
| POS | `/pos` | ขายสินค้า |

---

## 🐛 Troubleshooting

### ปัญหา: ข้อมูลไม่อัพเดต
**วิธีแก้:**
```bash
php artisan cache:clear
npm run build
# Refresh browser (Ctrl+Shift+R)
```

### ปัญหา: รูปภาพไม่แสดง
**วิธีแก้:**
```bash
php artisan storage:link
# ตรวจสอบ public/storage symlink
```

### ปัญหา: Database connection error
**วิธีแก้:**
```bash
# ตรวจสอบ .env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=inventory_management
# ตรวจสอบ MySQL กำลังทำงาน
```

### ปัญหา: 500 Error
**วิธีแก้:**
```bash
# ดู error log
tail -f storage/logs/laravel.log

# Clear cache
php artisan cache:clear
php artisan config:clear
```

---

## 📚 Documentation Links

- [Laravel Official Documentation](https://laravel.com/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [MySQL Documentation](https://dev.mysql.com/doc)

---

## 👥 ผู้ปฏิบัติงาน

| บทบาท | หน้าที่ |
|-------|--------|
| Admin | จัดการระบบทั้งหมด, สินค้า, ผู้ใช้, รายงาน |
| Staff | ขายสินค้า (POS) |

---

## 📞 ติดต่อ

- **ร้าน:** Leephone
- **โทร:** 089-560-8118
- **LINE:** @sombat
- **ที่อยู่:** 207 หมู่ 15 ต.เชียงดาว จ.เชียงใหม่

---

## 📄 ใบอนุญาต

[ระบุประเภทใบอนุญาต เช่น MIT, GPL, ฯลฯ]

---

**ปรับปรุงล่าสุด:** February 2025
