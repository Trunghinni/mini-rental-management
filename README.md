# Mini Rental Management System

Hệ thống quản lý nhà trọ mini.

## Description

Hệ thống hỗ trợ chủ trọ quản lý:

- Phòng
- Người thuê
- Hợp đồng
- Chỉ số điện nước
- Hóa đơn
- Thanh toán
- Sửa chữa
- Thông báo
- Báo cáo

Người thuê có thể:

- Xem hóa đơn
- Xem hợp đồng
- Xem điện nước
- Gửi yêu cầu sửa chữa
- Nhận thông báo
- Quản lý tài khoản

## Team

- TV1
- TV2
- TV3

## Tech Stack

### Frontend

- React
- Vite
- TypeScript
- Tailwind CSS

### Backend

- Node.js
- Express.js
- TypeScript

### Database

- PostgreSQL
- Prisma ORM

## Git Branch

- `main` — bảo vệ, chỉ merge qua Pull Request đã được duyệt.
- `develop` — nhánh tích hợp hàng ngày, cả nhóm merge feature vào đây trước.
- `feature/tv<số>-<module>` — 1 nhánh / 1 nhiệm vụ, ví dụ `feature/tv2-rooms`, `feature/tv3-tenants`.
  Tạo từ `develop`, code xong mở PR về `develop`, gắn TV1 review, merge xong thì xoá nhánh.
