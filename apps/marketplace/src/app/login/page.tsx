import dynamic from 'next/dynamic';
import Link from 'next/link';

const LoginForm = dynamic(() => import('@/components/forms/LoginForm'), {
  loading: () => <div className="h-64 w-full animate-pulse bg-zinc-100 rounded-2xl" />,
});

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col pt-32 lg:pt-48 px-6">
      <div className="max-w-md w-full mx-auto">
        <div className="text-center mb-16">
          <Link href="/" className="inline-flex items-center gap-3 mb-10 group">
            <div className="h-10 w-10 bg-zinc-900 rounded-sm flex items-center justify-center transition-transform duration-500 group-hover:rotate-90">
              <span className="text-white font-serif text-xl">D</span>
            </div>
            <span className="text-2xl font-serif font-medium tracking-tight text-zinc-900">DigitalCross</span>
          </Link>
          <h1 className="font-serif text-4xl text-zinc-900 mb-4 tracking-tight">Tekrar Hoş Geldiniz</h1>
          <p className="font-sans text-zinc-500">Vizyonunuzu yönetmeye devam edin.</p>
        </div>

        <div className="bg-zinc-50 rounded-[2rem] p-8 md:p-12 border border-zinc-100">
          <LoginForm />

          <div className="mt-10">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-widest">
                <span className="bg-zinc-50 px-4 text-zinc-400">Veya</span>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <button className="flex items-center justify-center gap-3 w-full h-12 rounded-full border border-zinc-200 bg-white text-zinc-700 font-medium text-sm hover:bg-zinc-50 transition-colors">
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Google ile Devam Et
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center pb-20">
          <p className="font-sans text-sm text-zinc-500">
            Hesabınız yok mu?{' '}
            <Link href="/register" className="font-medium text-zinc-900 underline underline-offset-4 hover:text-zinc-600 transition-colors">
              Ücretsiz Kayıt Olun
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
