import Link from 'next/link';
import { Github, Twitter, Linkedin } from 'lucide-react';

export function Footer() {
  const navigation = {
    product: [
      { name: 'Şablonlar', href: '/templates' },
      { name: 'Fiyatlandırma', href: '/pricing' },
      { name: 'Özellikler', href: '#features' },
    ],
    company: [
      { name: 'Hakkımızda', href: '/about' },
      { name: 'Blog', href: '/blog' },
      { name: 'İletişim', href: '/contact' },
    ],
    legal: [
      { name: 'Gizlilik Politikası', href: '/privacy' },
      { name: 'Kullanım Koşulları', href: '/terms' },
      { name: 'Çerez Politikası', href: '/cookies' },
    ],
    social: [
      {
        name: 'Twitter',
        href: '#',
        icon: Twitter,
      },
      {
        name: 'GitHub',
        href: '#',
        icon: Github,
      },
      {
        name: 'LinkedIn',
        href: '#',
        icon: Linkedin,
      },
    ],
  };

  return (
    <footer className="bg-white border-t border-zinc-100" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-24 lg:px-8">
        <div className="xl:grid xl:grid-cols-3 xl:gap-24">
          <div className="space-y-12">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-zinc-900 rounded-sm flex items-center justify-center">
                <span className="text-white font-serif text-xl">D</span>
              </div>
              <span className="text-2xl font-serif font-medium tracking-tight text-zinc-900">DigitalCross</span>
            </div>
            <p className="font-sans text-base leading-relaxed text-zinc-500 max-w-sm">
              Geleceğin dijital dünyasını estetik, performans ve sadelik üzerine inşa ediyoruz.
              Karmaşıklığı geride bırakın.
            </p>
            <div className="flex space-x-8">
              {navigation.social.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-zinc-400 hover:text-zinc-900 transition-colors"
                >
                  <span className="sr-only">{item.name}</span>
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <div className="mt-24 grid grid-cols-2 gap-12 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-12">
              <div>
                <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-widest mb-10">Ürün</h3>
                <ul role="list" className="space-y-6">
                  {navigation.product.map((item) => (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className="text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-16 md:mt-0">
                <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-widest mb-10">Şirket</h3>
                <ul role="list" className="space-y-6">
                  {navigation.company.map((item) => (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className="text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="md:grid md:grid-cols-2 md:gap-12">
              <div>
                <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-widest mb-10">Yasal</h3>
                <ul role="list" className="space-y-6">
                  {navigation.legal.map((item) => (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className="text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-24 border-t border-zinc-100 pt-12">
          <p className="text-xs text-zinc-400 tracking-wide">
            &copy; {new Date().getFullYear()} DigitalCross Marketing. Tüm hakları saklıdır.
          </p>
        </div>
      </div>
    </footer>
  );
}

