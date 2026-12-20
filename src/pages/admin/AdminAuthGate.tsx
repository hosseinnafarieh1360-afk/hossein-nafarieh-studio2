import { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldAlert } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { signInAdmin } from '../../services/studioApi';

interface AdminAuthGateProps {
  onAuthenticated: (email: string | null) => void;
}

export function AdminAuthGate({ onAuthenticated }: AdminAuthGateProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await signInAdmin(email.trim(), password);
      if (res.isAdmin) {
        onAuthenticated(res.email);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در احراز هویت مدیر.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-lg flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-[#29292E] bg-[#151519] p-8 space-y-6 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[#29292E] pb-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C5A46D]/40 bg-[#0B0B0D] text-[#C5A46D]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[#F5F3EF]">پنل مدیریت استودیو حسین نفریه</h1>
            <p className="text-xs text-[#99999F] mt-0.5">
              ورود اختصاصی مدیر با احراز هویت امن Supabase Auth
            </p>
          </div>
        </div>

        {!isSupabaseConfigured ? (
          <div className="rounded-2xl border border-[#C5A46D]/40 bg-[#0B0B0D] p-5 space-y-3 text-sm">
            <div className="flex items-center gap-2 text-[#C5A46D] font-semibold">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              <span>اتصال Supabase هنوز پیکربندی نشده است</span>
            </div>
            <p className="text-xs leading-7 text-[#99999F]">
              برای حفاظت کامل از اطلاعات مشتریان و فعال‌سازی پنل مدیریت، دسترسی عمومی به این بخش غیرفعال است. مراحل راه‌اندازی:
            </p>
            <ol className="list-decimal pr-5 space-y-1.5 text-xs text-[#F5F3EF]/85 leading-6">
              <li>فایل <bdi dir="ltr" className="font-latin text-[#C5A46D]">supabase/schema.sql</bdi> را در Supabase SQL Editor اجرا کنید.</li>
              <li>کاربر مدیر را در Supabase Auth بسازید و <bdi dir="ltr" className="font-latin text-[#C5A46D]">profiles.role = 'admin'</bdi> را تنظیم کنید.</li>
              <li>متغیرهای <bdi dir="ltr" className="font-latin text-[#C5A46D]">VITE_SUPABASE_URL</bdi> و <bdi dir="ltr" className="font-latin text-[#C5A46D]">VITE_SUPABASE_ANON_KEY</bdi> را در فایل <bdi dir="ltr">.env</bdi> یا GitHub Secrets قرار دهید.</li>
            </ol>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="admin-email" className="text-sm font-medium text-[#F5F3EF]">
                ایمیل مدیر
              </label>
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
                placeholder="admin@hossein-nafarieh.ir"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="admin-password" className="text-sm font-medium text-[#F5F3EF]">
                رمز عبور
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPass ? 'text' : 'password'}
                  dir="ltr"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 pl-11 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-pressed={showPass}
                  aria-label={showPass ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99999F] hover:text-[#F5F3EF]"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-12 rounded-xl bg-[#C5A46D] px-5 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D] disabled:opacity-60 transition-colors"
            >
              {loading ? 'در حال بررسی اعتبار...' : 'ورود به پنل مدیریت'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
