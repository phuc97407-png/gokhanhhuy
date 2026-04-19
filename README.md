# GoKhanhHuy Source

Next.js App Router source cho cua hang/xuong go quy mo vua va nho.

## Stack

- Next.js 14+ style App Router (hien tai generated with Next.js 16)
- TypeScript + ESLint
- Tailwind CSS + shadcn/ui
- Prisma ORM + Neon PostgreSQL
- React Hook Form + Zod
- UploadThing (san sang tich hop upload)
- Recharts (dashboard doanh thu)
- Zustand (client state)

## Chay du an

```bash
npm install
npm run prisma:generate
npm run dev
```

De khoi tao nhanh du lieu mau:

```bash
npm run prisma:push
npm run prisma:seed
```

## Bien moi truong

Tao file `.env` theo mau `.env.example`:

```env
DATABASE_URL="postgresql://user:password@ep-cool-darkness-123.us-east-2.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:password@ep-cool-darkness-123.us-east-2.aws.neon.tech/neondb?sslmode=require"
NEXT_PUBLIC_BANK_ID="970422"
NEXT_PUBLIC_BANK_ACCOUNT_NO="0000000000"
NEXT_PUBLIC_BANK_ACCOUNT_NAME="GO KHANH HUY"
ADMIN_EXPORT_SECRET="change-me-admin-export-secret"
ADMIN_EXPORT_TTL_SECONDS="7200"
ADMIN_ENFORCE_MUTATING_ADMIN_API="false"
```

`ADMIN_EXPORT_SECRET` duoc dung de cap cookie HttpOnly cho quyen xuat CSV kho.
Khi bam "Xuat CSV", he thong se yeu cau nhap khoa admin neu chua co cookie hop le.
TTL mac dinh cua cookie export: 2 gio tren production, 15 phut tren development.
Co the ghi de bang `ADMIN_EXPORT_TTL_SECONDS`.
Neu bat `ADMIN_ENFORCE_MUTATING_ADMIN_API=true`, Proxy se yeu cau cookie admin export
cho cac API quan tri co method mutating trong allowlist chi tiet method/path.

## Proxy policy hien tai

- Bao ve CSV export: `GET /api/admin/inventory/logs?format=csv`
- Bao ve mutating API (khi bat `ADMIN_ENFORCE_MUTATING_ADMIN_API=true`):
  - `POST /api/admin/inventory/import`
  - `POST /api/admin/variants`
  - `PATCH/DELETE /api/admin/variants/:variantId`
  - `PATCH /api/admin/orders/:orderId/payment`
  - `PATCH /api/admin/orders/:orderId/status`

## Test

```bash
npm test
```

Vitest da cau hinh alias `@/*` trong `vitest.config.ts`.

## Prisma

```bash
npm run prisma:migrate -- --name init
npm run prisma:generate
```

## Cau truc thu muc

```text
src/
	app/
		(auth)/
		(shop)/
		admin/
		api/
	components/
		ui/
		shared/
		forms/
	lib/
	services/
	store/
	types/
	constants/
```

## Trang thai don hang/thanh toan

- paymentStatus: `PENDING | PAID | CANCELLED`
- orderStatus: `NEW -> AWAITING_PAYMENT -> PAID -> PROCESSING -> SHIPPING -> DELIVERED`

## API da scaffold

- `POST /api/orders`
- `PATCH /api/admin/orders/:orderId/payment`
- `GET /api/admin/orders?limit=20`
- `GET /api/admin/analytics/revenue?days=30`
- `GET/POST /api/categories`
- `GET/POST /api/products`

## Luu y MVP thanh toan

- Ho tro COD va chuyen khoan thu cong.
- Dashboard chi tinh doanh thu tu don `PAID`.
- Luong xac nhan thanh toan duoc thuc hien boi admin.
