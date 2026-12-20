# گزارش اصلاحات و ارتقا — استودیو حسین نفریه (FIXES_REPORT)

تمامی ایرادهای شناسایی‌شده در [AUDIT_REPORT.md](AUDIT_REPORT.md) (به‌جز مورد وابسته به کلیدهای پروژه زنده Supabase کارفرما) در کد اصلاح و آزمایش شدند.

---

## ۱. خلاصه اصلاحات انجام‌شده

### الف) پیش‌تولید مسیرهای استاتیک برای GitHub Pages (رفع خطای HTTP 404 اولیه)
- **فایل جدید:** `scripts/prerender-routes.mjs`
- **تغییر در:** `package.json` (اسکریپت `build`)
- **شرح:** در پایان بیلد Vite، برای ۳۵ مسیر شناخته‌شده سایت (تمامی صفحات اصلی، ۷ صفحه خدمات، نمونه‌کارهای اصلی، تورهای مجازی ۳۶۰ درجه و مقالات مجله) فایل `index.html` اختصاصی با `<title>`، `<meta name="description">`، تگ‌های Open Graph و `<link rel="canonical">` اختصاصی هر صفحه داخل `dist/<route>/index.html` تولید می‌شود.
- **نتیجه:** بازدید مستقیم، Refresh و خزش موتورهای جستجو روی مسیرهای داخلی مستقیماً **HTTP 200** دریافت می‌کنند، در حالی که مسیرهای نامعتبر همچنان به `404.html` و صفحه ۴۰۴ اختصاصی هدایت می‌شوند.

### ب) بهینه‌سازی دارایی لوگو و کاهش وزن بارگذاری اولیه
- **فایل جدید:** `public/assets/hossein-logo-sm.png` (`96×96` پیکسل، `19.2 KB` به‌جای نسخه `523.2 KB` قبلی — حدود ۹۶٪ کاهش حجم)
- **تغییر در:** `src/data/seedData.ts` (`DEFAULT_SITE_SETTINGS.logoUrl`)

### ج) رفع بریدگی نام برند و بهبود چیدمان در موبایل کوچک (`320px`)
- **تغییر در:** `src/components/Header.tsx` و `src/components/FloatingWhatsApp.tsx`
- **شرح:**
  - تنظیم ابعاد لوگومارک، فاصله‌ها و دکمه «سفارش» / «ثبت سفارش» در عرض `<360px` تا عبارت **«استودیو حسین نفریه»** بدون بریدگی (`...`) حتی در عرض `320px` نمایش داده شود.
  - رندر شرطی محتوای کشوی منوی موبایل فقط در زمان باز بودن (`drawerOpen`) تا هیچ `<img>` پنهانی در DOM بسته `<header>` وجود نداشته باشد.
  - فشرده‌سازی دکمه شناور واتساپ در موبایل (`bottom-3.5 left-3.5`) برای جلوگیری از همپوشانی با محتوا در عرض‌های کوچک.

### د) اصلاح سلسله‌مراتب هدینگ‌ها (`H1 → H2 → H3`) در صفحه تماس با ما
- **تغییر در:** `src/pages/ContactPage.tsx` و `src/components/ServiceOrderForm.tsx`
- **شرح:** افزودن هدینگ `<h2>` به بخش اطلاعات تماس و تنظیم `headingAs` روی `h2` در `ServiceOrderForm` تا صفحه `/contact` بدون پرش از `H1` به `H3` باشد.

### هـ) تکمیل مدیریت گالری نمونه‌کارها (`portfolio_media`) و بهینه‌سازی React Hooks
- **تغییر در:** `src/pages/admin/AdminContentTabs.tsx`، `src/services/studioApi.ts`، `src/context/StudioContext.tsx`، `src/context/studioContextDef.ts`، `src/pages/OrderPage.tsx` و `src/components/PanoramaViewer.tsx`
- **شرح:**
  - افزودن بخش کامل مدیریت گالری تصاویر و ویدئوها (`portfolio_media`) به تب مدیریت نمونه‌کارها در پنل ادمین.
  - رفع تمام خطاها و هشدارهای `eslint` (`react-hooks/set-state-in-effect`, `react-hooks/exhaustive-deps`, `react-refresh/only-export-components`) با جداسازی Context/Hook و حذف `setState` همزمان درون `useEffect`.

### و) افزودن ESLint و گسترش تست‌های خودکار Vitest
- **فایل جدید:** `eslint.config.js`
- **تغییر در:** `package.json` و `src/test/studio.test.tsx`
- **شرح:** اجرای همزمان `tsc --noEmit && eslint .` در اسکریپت `lint` و افزودن تست‌های سلسله‌مراتب هدینگ در `/contact` و رندر و جابه‌جایی تمام ۹ تب پنل مدیریت (`/admin`) با نشست مدیر شبیه‌سازی‌شده (Mocked).

---

## ۲. نتایج تست‌های خودکار و بیلد
- `npm run lint` (`tsc --noEmit && eslint .`): **۰ خطا، ۰ هشدار**
- `npm test` (`vitest run`): **۱۲ از ۱۲ تست موفق**
- `npm run build`: **موفق** + پیش‌تولید ۳۵ مسیر استاتیک در `dist/`

---

## ۳. وضعیت Backend و موارد نیازمند اقدام کارفرما
- **وضعیت اتصال Supabase:** در زمان تحویل، متغیرهای محیطی پروژه واقعی Supabase (`VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY`) در اختیار مخزن نیست؛ بنابراین فرم سفارش در نسخه آنلاین فعلی در حالت **`local-preview`** عمل می‌کند و ورود واقعی به پنل مدیریت تا زمان تنظیم کلیدهای Supabase قفل امنیتی خود را حفظ می‌کند.
- **مراحل اتصال توسط کارفرما:**
  1. اجرای `supabase/schema.sql` در Supabase SQL Editor.
  2. ایجاد کاربر مدیر در Supabase Auth و تنظیم `role = 'admin'` در جدول `profiles`.
  3. ثبت `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY` در `Settings → Secrets and variables → Actions → Variables` مخزن `hossein-nafarieh-studio2`.
