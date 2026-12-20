# استودیو حسین نفریه (HOSSEIN NAFARIEH STUDIO)

وب‌سایت رسمی چندصفحه‌ای، سیستم تور مجازی ۳۶۰ درجه، فرم ثبت سفارش ۵ مرحله‌ای و پنل مدیریت اختصاصی **استودیو حسین نفریه** — تهران، شهریار.

> **CREATE VISUALS. BUILD IDENTITY. MAKE AN IMPACT.**

- **آدرس آنلاین (GitHub Pages):** `https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/`
- **گزارش ممیزی فنی:** [AUDIT_REPORT.md](AUDIT_REPORT.md)
- **گزارش اصلاحات و تست‌ها:** [FIXES_REPORT.md](FIXES_REPORT.md)

## تکنولوژی‌ها
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Motion, Lucide React
- **360° Virtual Tour:** Pannellum (Equirectangular Multi-Scene & Interactive Hotspots)
- **Backend & Storage:** Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Quality & Testing:** TypeScript, ESLint, Vitest, Testing Library, GitHub Actions CI/CD

## راه‌اندازی محلی
1. نصب وابستگی‌ها:
   ```bash
   npm install
   ```
2. کپی فایل محیطی و تنظیم کلیدهای عمومی Supabase:
   ```bash
   cp .env.example .env
   ```
   مقادیر `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY` را وارد کنید.
3. اجرای اسکریپت پایگاه داده در Supabase SQL Editor:
   فایل [`supabase/schema.sql`](supabase/schema.sql) را اجرا کنید تا تمام ۱۵ جدول، ایندکس‌ها، Storage Bucketها، تابع ثبت سفارش امن (`submit_studio_order`) و قوانین RLS ساخته شوند.
4. ارتقای حساب مدیر به `admin`:
   پس از ساخت کاربر در Supabase Auth، نقش کاربر را در جدول `profiles` به `'admin'` تغییر دهید:
   ```sql
   update public.profiles set role = 'admin' where email = 'YOUR_ADMIN_EMAIL';
   ```
5. اجرای سرور توسعه:
   ```bash
   npm run dev
   ```

## تست و بیلد تولید
- بررسی تایپ‌ها و قوانین کدنویسی: `npm run lint` (`tsc --noEmit && eslint .`)
- اجرای تست‌های خودکار: `npm test` (`vitest run`)
- ساخت نسخه نهایی + پیش‌تولید مسیرهای GitHub Pages: `npm run build`
