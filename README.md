# Grovia — Quản lý cửa hàng tạp hóa

Ứng dụng full-stack chạy local, gồm frontend React/Vite và backend ASP.NET Core Web API kết nối MongoDB Atlas. Hệ thống hỗ trợ JWT, phân quyền `ADMIN` / `USER`, đăng ký tài khoản, CRUD, nhập kho, POS, hóa đơn, lịch sử kho và thống kê.

## Cấu trúc

```text
grocery-store/
├── backend/GroceryStore.Api/   ASP.NET Core 8 + MongoDB.Driver
├── frontend/                   React + Vite + Tailwind CSS
├── GroceryStore.sln
└── README.md
```

Backend tuân theo luồng `Controller → Service → Repository → MongoDB.Driver → MongoDB Atlas`. Frontend chỉ gọi REST API, không kết nối trực tiếp MongoDB.

## 1. Cấu hình MongoDB Atlas

Trong MongoDB Atlas, cho phép IP máy đang chạy ứng dụng truy cập Cluster0. Tại thư mục gốc dự án, chạy trình cấu hình và nhập mật khẩu Atlas khi được hỏi:

```powershell
.\setup-local.ps1
```

Script mã hóa các ký tự đặc biệt trong mật khẩu, tự sinh khóa JWT và lưu cấu hình bằng .NET User Secrets. Không đưa mật khẩu Atlas hoặc khóa JWT vào `appsettings.json` hay Git.

Nếu PowerShell chặn script, có thể chạy riêng cho phiên hiện tại:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup-local.ps1
```

## 2. Chạy backend

```powershell
cd backend\GroceryStore.Api
dotnet restore
dotnet run
```

- API: `http://localhost:5077/api`
- Swagger: `http://localhost:5077/swagger`
- Kiểm tra Atlas: `GET http://localhost:5077/api/database/ping`

Lần chạy đầu, `MongoDbInitializer` tự tạo index và seed danh mục, ba sản phẩm mẫu cùng tài khoản quản trị nếu collection đang rỗng. Dữ liệu hiện có không bị xóa.

Tài khoản seed mặc định:

```text
Username: admin
Password: Admin@123
```

Hãy đổi `SeedAdmin:Password` bằng User Secrets trước lần seed đầu nếu đây không phải môi trường thử nghiệm.

## 3. Chạy frontend

Mở cửa sổ lệnh thứ hai:

```powershell
cd frontend
npm install
npm run dev
```

Mở `http://127.0.0.1:5173`. Ứng dụng yêu cầu backend và MongoDB Atlas hoạt động; chế độ xem demo đã được loại bỏ.

Muốn đổi địa chỉ API, sao chép `.env.example` thành `.env` và cập nhật `VITE_API_URL`.

## Phân quyền

| Chức năng | ADMIN | USER |
|---|:---:|:---:|
| Dashboard, thống kê | ✓ | — |
| Nhân viên, danh mục, nhà cung cấp | ✓ | — |
| Nhập kho, tồn kho | ✓ | — |
| Xem và tìm sản phẩm | ✓ | ✓ |
| Bán hàng, tạo hóa đơn | ✓ | ✓ |
| Thêm khách hàng | ✓ | ✓ |
| Xem hóa đơn | Tất cả | Do mình tạo |

## API chính

```text
POST   /api/auth/login
POST   /api/auth/register
GET    /api/auth/me
GET    /api/database/ping

GET/POST/PUT/DELETE /api/users
GET/POST/PUT/DELETE /api/categories
GET/POST/PUT/DELETE /api/products
GET/POST/PUT/DELETE /api/suppliers
GET/POST/PUT/DELETE /api/customers

POST   /api/import-orders
GET    /api/import-orders
POST   /api/invoices
GET    /api/invoices
GET    /api/inventory
GET    /api/inventory/transactions

GET    /api/statistics/dashboard
GET    /api/statistics/revenue/daily
GET    /api/statistics/revenue/monthly
GET    /api/statistics/best-selling-products
```

Ví dụ đăng nhập:

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "Admin@123"
}
```

Ví dụ tạo hóa đơn — backend tự lấy giá bán, kiểm tra tồn kho, trừ kho, cộng điểm và tạo lịch sử kho:

```http
POST /api/invoices
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "customerId": null,
  "paymentMethod": "CASH",
  "items": [
    { "productId": "<OBJECT_ID>", "quantity": 2 }
  ]
}
```

Response lỗi thống nhất:

```json
{
  "status": 400,
  "message": "Sản phẩm Coca Cola 330ml không đủ tồn kho",
  "timestamp": "2026-08-13T10:20:00Z"
}
```

## Kiểm tra build

```powershell
dotnet build GroceryStore.sln
cd frontend
npm run build
```

Lỗi thường gặp:

- `MongoServerSelectionError`: kiểm tra mật khẩu, Network Access và connection string Atlas.
- `401 Unauthorized`: token hết hạn hoặc chưa gửi header `Authorization: Bearer ...`.
- `409 Conflict`: trùng username, code sản phẩm, barcode hoặc số điện thoại.
- CORS trong trình duyệt: đảm bảo frontend chạy đúng `http://localhost:5173`.
