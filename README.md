# بک‌اند تمیم (NestJS)

یک API مشترک برای **پنل ادمین** (`tamim-admin`) و **سایت اصلی** (`legal-platform`). هر دو فرانت از همین سرویس استفاده می‌کنند؛ بک‌اند جدا برای سایت اصلی لازم نیست.

فاز اول: **PostgreSQL** + **Prisma** + ماژول **Analytics** برای داشبورد ادمین.

## پیش‌نیاز

- Node.js 20+
- PostgreSQL 14+

## راه‌اندازی

از ریشهٔ مخزن (کنار پوشه‌های `tamim-admin` و `legal-platform`):

```bash
cd backend
cp .env.example .env   # ویرایش DATABASE_URL و در صورت نیاز CORS_ORIGIN
npm install
npm run prisma:generate
npm run prisma:migrate # یا prisma migrate deploy روی سرور
npm run start:dev
```

پیش‌فرض پورت: **3001** (`PORT` در `.env`).

فرانت **پنل ادمین** روی `http://localhost:3000` و **سایت اصلی** را برای توسعهٔ همزمان روی پورت **3002** اجرا کنید (`legal-platform`: `npm run dev:alt`).

## مستندات Swagger

بعد از اجرای سرور: [http://localhost:3001/api/docs](http://localhost:3001/api/docs)

## API داشبورد (پیشوند `/api`)

| متد | مسیر | توضیح |
|-----|------|--------|
| GET | `/analytics/summary` | آمار کارت‌های داشبورد |
| GET | `/analytics/contracts/chart` | روند ثبت قراردادها، ۷ روز اخیر |
| GET | `/analytics/activities?page=&limit=` | فعالیت‌های اخیر با صفحه‌بندی |

فرمت پاسخ موفق (پس از interceptor):

```json
{ "status": "success", "message": "...", "data": { ... } }
```

خطا:

```json
{ "status": "error", "message": "...", "data": null }
```

## تست e2e

نیاز به دیتابیس متصل به همان `DATABASE_URL`:

```bash
set RUN_E2E=1
npm run test:e2e
```

---

<details>
<summary>English (Nest default hints)</summary>

See `nest-cli.json`, `eslint.config.mjs`. Production: `npm run build` then `npm run start:prod`.

</details>
