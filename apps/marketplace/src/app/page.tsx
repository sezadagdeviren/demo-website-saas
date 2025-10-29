import Link from 'next/link';
import { Button } from '@/components/ui/button';

const features = [
  {
    name: 'E-ticaret Şablonları',
    description: 'Ürün listeleme, sepet ve ödeme sistemi ile tam fonksiyonel online mağazalar.',
    icon: '🛒',
  },
  {
    name: 'Portfolio Vitrini',
    description: 'Çalışmalarınızı ve hizmetlerinizi sergilemek için profesyonel portfolyolar.',
    icon: '🎨',
  },
  {
    name: 'Blog Yayıncılığı',
    description: 'Kategori ve etiket sistemi ile içerik odaklı blog şablonları.',
    icon: '📝',
  },
  {
    name: 'Landing Sayfaları',
    description: 'Pazarlama kampanyalarınız için yüksek dönüşüm sağlayan sayfalar.',
    icon: '🚀',
  },
  {
    name: 'Özel Alan Adı',
    description: 'Profesyonel görünüm için kendi alan adınızı bağlayın.',
    icon: '🌐',
  },
  {
    name: 'Analitik',
    description: 'Ziyaretçi davranışlarını ve dönüşüm metriklerini takip edin.',
    icon: '📊',
  },
];

export default function Home() {
  return (
    <div className="bg-white">
      {/* Hero section */}
      <div className="relative isolate overflow-hidden bg-gradient-to-b from-indigo-100/20">
        <div className="mx-auto max-w-7xl pb-24 pt-10 sm:pb-32 lg:grid lg:grid-cols-2 lg:gap-x-8 lg:px-8 lg:py-40">
          <div className="px-6 lg:px-0 lg:pt-4">
            <div className="mx-auto max-w-2xl">
              <div className="max-w-lg">
                <div className="mt-24 sm:mt-32 lg:mt-16">
                  <Link href="/templates" className="inline-flex space-x-6">
                    <span className="rounded-full bg-indigo-600/10 px-3 py-1 text-sm font-semibold leading-6 text-indigo-600 ring-1 ring-inset ring-indigo-600/10">
                      Yeni Şablonlar
                    </span>
                    <span className="inline-flex items-center space-x-2 text-sm font-medium leading-6 text-gray-600">
                      <span>Yeni çıktı</span>
                    </span>
                  </Link>
                </div>
                <h1 className="mt-10 text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
                  Web sitenizi dakikalar içinde oluşturun
                </h1>
                <p className="mt-6 text-lg leading-8 text-gray-600">
                  Profesyonel tasarlanmış şablonlarla ürün ve hizmetlerinizi sergileyin. 
                  Kod yazmaya gerek yok. Bugün ücretsiz deneme ile başlayın.
                </p>
                <div className="mt-10 flex items-center gap-x-6">
                  <Link href="/register">
                    <Button size="lg">Hemen Başla</Button>
                  </Link>
                  <Link href="/templates" className="text-sm font-semibold leading-6 text-gray-900">
                    Şablonları gör <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-20 sm:mt-24 md:mx-auto md:max-w-2xl lg:mx-0 lg:mt-0 lg:w-screen">
            <div className="absolute inset-y-0 right-1/2 -z-10 -mr-10 w-[200%] skew-x-[-30deg] bg-white shadow-xl shadow-indigo-600/10 ring-1 ring-indigo-50 md:-mr-20 lg:-mr-36" aria-hidden="true" />
            <div className="shadow-lg md:rounded-3xl">
              <div className="bg-indigo-500 [clip-path:inset(0)] md:[clip-path:inset(0_round_theme(borderRadius.3xl))]">
                <div className="absolute -inset-y-px left-1/2 -z-10 ml-10 w-[200%] skew-x-[-30deg] bg-indigo-100 opacity-20 ring-1 ring-inset ring-white md:ml-20 lg:ml-36" aria-hidden="true" />
                <div className="relative px-6 pt-8 sm:pt-16 md:pl-16 md:pr-0">
                  <div className="mx-auto max-w-2xl md:mx-0 md:max-w-none">
                    <div className="w-screen overflow-hidden rounded-tl-xl bg-gray-900">
                      <div className="flex bg-gray-800/40 ring-1 ring-white/5">
                        <div className="-mb-px flex text-sm font-medium leading-6 text-gray-400">
                          <div className="border-b border-r border-b-white/20 border-r-white/10 bg-white/5 px-4 py-2 text-white">
                            DemoPreview.tsx
                          </div>
                          <div className="border-r border-gray-600/10 px-4 py-2">App.tsx</div>
                        </div>
                      </div>
                      <div className="px-6 pb-14 pt-6">
                        {/* Code block content */}
                        <pre className="text-[0.8125rem] leading-6 text-gray-300">
                          <code>
                            {`export default function DemoPreview() {
  return (
    <main className="bg-white">
      <header className="absolute inset-x-0 top-0 z-50">
        {/* Navigation */}
      </header>
      <div className="relative">
        <div className="mx-auto max-w-7xl">
          <div className="relative z-10 pt-14">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Your Demo Website
            </h1>
            <p className="mt-4 text-xl text-gray-500">
              This is your customizable demo website.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}`}
                          </code>
                        </pre>
                      </div>
                    </div>
                  </div>
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10 md:rounded-3xl" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-white sm:h-32" />
      </div>

      {/* Feature section */}
      <div className="mx-auto mt-32 max-w-7xl px-6 sm:mt-56 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-base font-semibold leading-7 text-indigo-600">İhtiyacınız olan her şey</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Tasarım becerisi gerektirmez
          </p>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            Şablonlarımız kolay özelleştirilebilir şekilde tasarlandı. Sadece bir şablon seçin, içeriğinizi ekleyin ve hazırsınız.
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.name} className="flex flex-col">
                <dt className="text-base font-semibold leading-7 text-gray-900">
                  <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
                    <span className="text-xl text-white">{feature.icon}</span>
                  </div>
                  {feature.name}
                </dt>
                <dd className="mt-1 flex flex-auto flex-col text-base leading-7 text-gray-600">
                  <p className="flex-auto">{feature.description}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* CTA section */}
      <div className="mt-32 sm:mt-56">
        <div className="relative isolate overflow-hidden bg-gray-900 px-6 py-24 text-center shadow-2xl sm:rounded-3xl sm:px-16">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Başlamaya hazır mısınız?
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-gray-300">
            Kullanımı kolay platformumuzla bugün demo web sitenizi oluşturun. Deneme için kredi kartı gerekmez.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link href="/register">
              <Button size="lg">Hemen Başla</Button>
            </Link>
            <Link href="/templates" className="text-sm font-semibold leading-6 text-white">
              Daha fazla bilgi <span aria-hidden="true">→</span>
            </Link>
          </div>
          <svg
            viewBox="0 0 1024 1024"
            className="absolute left-1/2 top-1/2 -z-10 h-[64rem] w-[64rem] -translate-x-1/2 -translate-y-1/2 [mask-image:radial-gradient(closest-side,white,transparent)]"
            aria-hidden="true"
          >
            <circle cx={512} cy={512} r={512} fill="url(#827591b1-ce8c-4110-b064-7cb85a0b1217)" fillOpacity="0.7" />
            <defs>
              <radialGradient id="827591b1-ce8c-4110-b064-7cb85a0b1217">
                <stop stopColor="#3b82f6" />
                <stop offset={1} stopColor="#1d4ed8" />
              </radialGradient>
            </defs>
          </svg>
        </div>
      </div>
    </div>
  );
}
