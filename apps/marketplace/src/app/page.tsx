import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  ArrowRight,
  Sparkles,
  Layout,
  Cpu,
  Fingerprint,
  Zap,
  ShieldCheck
} from 'lucide-react';

export default function Home() {
  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <section className="relative px-6 pt-32 pb-40 lg:pt-48 lg:pb-56 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-8 rounded-full bg-zinc-100 text-zinc-600 text-xs font-medium tracking-wider uppercase animate-in fade-in duration-1000">
            <Sparkles className="h-3 w-3" />
            <span>Dijital Dönüşümün Yeni Standartı</span>
          </div>

          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-zinc-900 tracking-tight leading-[0.9] mb-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150">
            Zahmetsizce <br />
            <span className="italic text-zinc-400">Görkemli</span> Sonuçlar.
          </h1>

          <p className="font-sans text-lg md:text-xl text-zinc-500 max-w-2xl mx-auto mb-12 leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
            Karmaşıklıktan uzak, estetik odaklı ve yüksek performanslı web çözümleri.
            İşinizi büyütmek için teknik detayları bize bırakın, siz sadece vizyonunuza odaklanın.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-2 duration-1000 delay-500">
            <Link href="/register">
              <Button size="lg" className="h-14 px-10 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 transition-all duration-300 text-base font-medium group">
                Hemen Başlayın
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="/templates">
              <Button variant="ghost" size="lg" className="h-14 px-8 rounded-full text-zinc-600 hover:bg-zinc-50 text-base">
                Şablonları İnceleyin
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="bg-zinc-50 py-32 lg:py-48 border-y border-zinc-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-24 items-center">
            <div>
              <h2 className="font-serif text-4xl md:text-5xl text-zinc-900 leading-tight mb-8">
                Tasarım sadece nasıl göründüğü değil, nasıl <span className="italic">hissettirdiğidir</span>.
              </h2>
              <p className="font-sans text-lg text-zinc-500 mb-8 leading-relaxed">
                Platformumuzda her piksel, kullanıcınızın güvenini kazanmak ve markanızın vizyonunu
                en saf haliyle yansıtmak üzere modernize edilmiştir.
              </p>
              <ul className="space-y-4">
                {[
                  'Özel font eşleşmeleri ve tipografik hiyerarşi',
                  'Ferah ve nefes alan minimalist düzenler',
                  'Hızlı yüklenen, SEO dostu altyapı'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-zinc-700 font-medium">
                    <div className="h-2 w-2 rounded-full bg-zinc-900"></div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="aspect-[4/3] bg-zinc-200 rounded-3xl overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-tr from-zinc-200 to-zinc-100 animate-pulse"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Layout className="h-24 w-24 text-zinc-300 group-hover:scale-110 transition-transform duration-700" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-32 lg:py-56">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-24">
            <h3 className="font-serif text-3xl md:text-4xl text-zinc-900 mb-4">Mükemmeliyet Ayrıntılarda Gizlidir</h3>
            <div className="h-1 w-20 bg-zinc-900"></div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-24">
            {[
              {
                title: 'Akıllı Altyapı',
                desc: 'En son teknolojilerle güçlendirilmiş, hata payı sıfıra indirilmiş sistem.',
                icon: Cpu
              },
              {
                title: 'Özgün Kimlik',
                desc: 'Hazır paket havasından uzak, markanıza özel dokunuşlar ve ayarlar.',
                icon: Fingerprint
              },
              {
                title: 'Işık Hızı',
                desc: 'Global CDN desteği ile dünyanın her yerinden anında erişim.',
                icon: Zap
              },
              {
                title: 'Maksimum Güvenlik',
                desc: 'Verileriniz ve siteniz için uçtan uca kurumsal düzeyde koruma.',
                icon: ShieldCheck
              },
              {
                title: 'Gelişmiş Analitik',
                desc: 'Ziyaretçilerinizi anlamanız için gereken tüm veriler parmaklarınızın ucunda.',
                icon: Sparkles
              },
              {
                title: 'Sorunsuz Entegrasyon',
                desc: 'Mevcut araçlarınızla ve süreçlerinizle tam uyumlu çalışma prensibi.',
                icon: Layout
              }
            ].map((feature, i) => (
              <div key={i} className="group cursor-default">
                <div className="mb-8 overflow-hidden inline-block">
                  <feature.icon className="h-10 w-10 text-zinc-400 group-hover:text-zinc-900 transition-colors duration-500" />
                </div>
                <h4 className="font-serif text-2xl text-zinc-900 mb-4 tracking-tight">{feature.title}</h4>
                <p className="font-sans text-zinc-500 leading-relaxed text-sm lg:text-base">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-32 lg:pb-56 px-6">
        <div className="max-w-5xl mx-auto bg-zinc-900 rounded-[3rem] p-12 md:p-24 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-10">
            <Sparkles className="h-40 w-40 text-white" />
          </div>

          <h2 className="font-serif text-4xl md:text-6xl text-white mb-8 tracking-tighter leading-none relative z-10">
            Sıradanlıktan <br /><span className="italic text-zinc-400">Sıyrılmaya</span> Hazır Mısınız?
          </h2>
          <p className="font-sans text-zinc-400 text-lg mb-12 max-w-xl mx-auto relative z-10 leading-relaxed">
            Dijital varlığınızı bir üst seviyeye taşımak için gereken her şey tek bir platformda toplandı.
          </p>
          <div className="relative z-10">
            <Link href="/register">
              <Button size="lg" className="h-14 px-12 rounded-full bg-white text-zinc-900 hover:bg-zinc-100 transition-all duration-300 text-base font-bold shadow-2xl">
                Hemen Ücretsiz Deneyin
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
