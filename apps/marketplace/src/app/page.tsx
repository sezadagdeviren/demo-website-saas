import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  ShoppingBag,
  Palette,
  FileText,
  Zap,
  Globe,
  BarChart3,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

const features = [
  {
    name: 'E-ticaret Çözümleri',
    description: 'Saniyeler içinde profesyonel bir online mağaza açın. Ödeme sistemleri hazır.',
    icon: ShoppingBag,
    color: 'text-blue-600',
    bg: 'bg-blue-100',
  },
  {
    name: 'Göz Alıcı Portfolyolar',
    description: 'Yaratıcılığınızı ve projelerinizi en iyi şekilde sergileyen modern tasarımlar.',
    icon: Palette,
    color: 'text-purple-600',
    bg: 'bg-purple-100',
  },
  {
    name: 'Dinamik Blog Yazılımı',
    description: 'İçeriklerinizi kolayca yönetin ve okuyucularınızla profesyonelce buluşun.',
    icon: FileText,
    color: 'text-rose-600',
    bg: 'bg-rose-100',
  },
  {
    name: 'Işık Hızında Performans',
    description: 'En son teknolojilerle optimize edilmiş, SEO dostu ve hızlı yüklenen sayfalar.',
    icon: Zap,
    color: 'text-amber-600',
    bg: 'bg-amber-100',
  },
  {
    name: 'Global Erişim',
    description: 'Dünyanın her yerinden erişilebilir, güvenilir ve ölçeklenebilir altyapı.',
    icon: Globe,
    color: 'text-emerald-600',
    bg: 'bg-emerald-100',
  },
  {
    name: 'Gelişmiş Analitik',
    description: 'Verilerinizi takip edin ve işletmenizi büyütmek için akıllı kararlar alın.',
    icon: BarChart3,
    color: 'text-indigo-600',
    bg: 'bg-indigo-100',
  },
];

export default function Home() {
  return (
    <div className="bg-white selection:bg-indigo-100 selection:text-indigo-900">
      {/* Hero section */}
      <div className="relative isolate overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)' }}></div>
        </div>

        <div className="mx-auto max-w-7xl px-6 pb-24 pt-10 sm:pb-32 lg:flex lg:px-8 lg:py-40">
          <div className="mx-auto max-w-2xl lg:mx-0 lg:max-w-xl lg:flex-shrink-0 lg:pt-8">
            <div className="mt-24 sm:mt-32 lg:mt-16">
              <Link href="/templates" className="inline-flex space-x-6">
                <span className="rounded-full bg-indigo-600/10 px-3 py-1 text-sm font-semibold leading-6 text-indigo-600 ring-1 ring-inset ring-indigo-600/10">
                  Yeni Nesil SaaS Platformu
                </span>
                <span className="inline-flex items-center space-x-2 text-sm font-medium leading-6 text-gray-600">
                  <span>Sürüm 2.0 Yayında</span>
                  <ArrowRight className="h-4 w-4 text-gray-400" />
                </span>
              </Link>
            </div>
            <h1 className="mt-10 text-4xl font-bold tracking-tight text-gray-900 sm:text-7xl">
              Fikirlerinizi <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Gerçeğe</span> Dönüştürün.
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Kod yazma derdi olmadan, profesyonel web sitenizi dakikalar içinde yayına alın.
              SaaS altyapımızla işletmenizi büyütmeye bugün başlayın.
            </p>
            <div className="mt-10 flex items-center gap-x-6">
              <Link href="/register">
                <Button size="lg" className="rounded-full px-8 shadow-lg shadow-indigo-200 transition-all hover:scale-105 active:scale-95">
                  Ücretsiz Başlayın
                </Button>
              </Link>
              <Link href="/templates" className="text-sm font-semibold leading-6 text-gray-900 group">
                Şablonları Keşfet <span className="inline-block transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <div className="mx-auto mt-16 flex max-w-2xl sm:mt-24 lg:ml-10 lg:mr-0 lg:mt-0 lg:max-w-none lg:flex-none xl:ml-32">
            <div className="max-w-3xl flex-none sm:max-w-5xl lg:max-w-none">
              <div className="-m-2 rounded-xl bg-gray-900/5 p-2 ring-1 ring-inset ring-gray-900/10 lg:-m-4 lg:rounded-2xl lg:p-4">
                <div className="relative rounded-md shadow-2xl ring-1 ring-gray-900/10 overflow-hidden bg-white">
                  <Image
                    src="/dashboard-mockup.png"
                    alt="App screenshot"
                    width={2432}
                    height={1442}
                    className="w-[76rem] rounded-md shadow-2xl ring-1 ring-gray-900/10"
                    priority
                  />
                  {/* Glassmorphism overlays */}
                  <div className="absolute top-1/4 -left-10 hidden sm:block">
                    <div className="bg-white/80 backdrop-blur-md p-4 rounded-xl shadow-xl border border-white/20 ring-1 ring-black/5 flex items-center gap-4 max-w-[200px]">
                      <div className="bg-green-100 p-2 rounded-lg text-green-600">
                        <CheckCircle2 className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-tighter">Site Durumu</p>
                        <p className="text-sm font-bold text-gray-900">Yayında</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feature section */}
      <div className="relative py-24 sm:py-32 overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-base font-semibold leading-7 text-indigo-600 uppercase tracking-widest">Platform Gücü</h2>
            <p className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              İşletmeniz İçin Her Şey Hazır
            </p>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Karmaşık teknik detayları biz hallediyoruz. Siz sadece markanızı büyütmeye odaklanın.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-12 gap-y-16 lg:max-w-none lg:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.name} className="relative group p-8 rounded-3xl bg-white border border-gray-100 shadow-sm transition-all hover:shadow-xl hover:border-indigo-100 hover:-translate-y-1">
                  <dt className="flex flex-col gap-4">
                    <div className={`${feature.bg} ${feature.color} flex h-14 w-14 items-center justify-center rounded-2xl transition-transform group-hover:scale-110`}>
                      <feature.icon className="h-8 w-8" aria-hidden="true" />
                    </div>
                    <span className="text-xl font-bold leading-7 text-gray-900">{feature.name}</span>
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                    <p className="flex-auto">{feature.description}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Stats section */}
      <div className="bg-gray-50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-y-16 text-center lg:grid-cols-3 lg:text-left">
            <div>
              <p className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">10,000+</p>
              <p className="mt-4 text-lg font-medium text-gray-600">Aktif Kullanıcı</p>
            </div>
            <div>
              <p className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">99.9%</p>
              <p className="mt-4 text-lg font-medium text-gray-600">Uptime Garantisi</p>
            </div>
            <div>
              <p className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">24/7</p>
              <p className="mt-4 text-lg font-medium text-gray-600">Canlı Destek</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA section */}
      <div className="bg-white">
        <div className="mx-auto max-w-7xl py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="relative isolate overflow-hidden bg-indigo-600 px-6 pt-16 shadow-2xl sm:rounded-3xl sm:px-16 md:pt-24 lg:flex lg:gap-x-20 lg:pt-0">
            <svg viewBox="0 0 1024 1024" className="absolute left-1/2 top-1/2 -z-10 h-[64rem] w-[64rem] -translate-x-1/2 [mask-image:radial-gradient(closest-side,white,transparent)]" aria-hidden="true">
              <circle cx="512" cy="512" r="512" fill="url(#circle-gradient)" fillOpacity="0.7" />
              <defs>
                <radialGradient id="circle-gradient">
                  <stop stopColor="#7775D6" />
                  <stop offset="1" stopColor="#E935C1" />
                </radialGradient>
              </defs>
            </svg>
            <div className="mx-auto max-w-md text-center lg:mx-0 lg:flex-auto lg:py-32 lg:text-left">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Zaman kaybetmeyin.<br />Bugün başlayın.
              </h2>
              <p className="mt-6 text-lg leading-8 text-indigo-100">
                Üyeliğinizi oluşturun ve ilk web sitenizi ücretsiz deneme süresiyle dakikalar içinde yayınlayın.
              </p>
              <div className="mt-10 flex items-center justify-center gap-x-6 lg:justify-start">
                <Link href="/register">
                  <Button size="lg" variant="secondary" className="rounded-full px-8 hover:bg-white transition-colors">
                    Hemen Başla
                  </Button>
                </Link>
                <Link href="/pricing" className="text-sm font-semibold leading-6 text-white group">
                  Fiyatlandırma <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </Link>
              </div>
            </div>
            <div className="relative mt-16 h-80 lg:mt-8">
              <Image
                src="/dashboard-mockup.png"
                alt="App screenshot"
                width={1824}
                height={1080}
                className="absolute left-0 top-0 w-[57rem] max-w-none rounded-md bg-white/5 ring-1 ring-white/10 opacity-20"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
