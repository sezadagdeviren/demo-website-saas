import prisma from '../lib/prisma';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  // Fetch page content from DB
  const pageData = await prisma.page.findUnique({
    where: { slug: 'home' }
  });

  const content = pageData ? {
    title: pageData.title,
    mainHeading: pageData.title,
    mainContent: pageData.content,
    metaTitle: pageData.meta_title
  } : {
    title: 'İşletmeniz İçin Mükemmel Çözüm',
    mainHeading: 'İşletmeniz İçin Mükemmel Çözüm',
    mainContent: 'Modern ve güçlü araçlarla işinizi bir üst seviyeye taşıyın',
    metaTitle: 'Landing Page'
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-6">
              {content.mainHeading}
            </h1>
            <p className="text-xl sm:text-2xl mb-8 text-indigo-100 max-w-3xl mx-auto">
              {content.mainContent}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary">
                Ücretsiz Dene
              </Button>
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
                Daha Fazla Bilgi
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Özellikler
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              İhtiyacınız olan her şey tek bir platformda
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🚀</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Hızlı Kurulum</h3>
              <p className="text-gray-600">
                Dakikalar içinde başlayın, kod yazmaya gerek yok
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Yüksek Performans</h3>
              <p className="text-gray-600">
                Optimize edilmiş altyapı ile hızlı ve güvenilir
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🎨</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Özelleştirilebilir</h3>
              <p className="text-gray-600">
                İhtiyaçlarınıza göre kolayca uyarlayın
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                Hakkımızda
              </h2>
              <p className="text-lg text-gray-600 mb-4">
                10 yıldır sektörde lider olarak, binlerce müşterimize hizmet veriyoruz.
              </p>
              <p className="text-lg text-gray-600 mb-6">
                Misyonumuz, işletmelere en iyi dijital çözümleri sunarak onların başarıya
                ulaşmasını sağlamaktır.
              </p>
              <Button>Hikayemiz</Button>
            </div>
            <div className="bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg h-96 flex items-center justify-center">
              <span className="text-6xl">🏢</span>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              İletişime Geçin
            </h2>
            <p className="text-xl text-gray-600">
              Size nasıl yardımcı olabileceğimizi öğrenin
            </p>
          </div>

          <form className="bg-white p-8 rounded-lg shadow-sm">
            <div className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  İsim
                </label>
                <Input
                  type="text"
                  id="name"
                  placeholder="Adınız Soyadınız"
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  E-posta
                </label>
                <Input
                  type="email"
                  id="email"
                  placeholder="ornek@email.com"
                  required
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                  Mesaj
                </label>
                <textarea
                  id="message"
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Mesajınızı buraya yazın..."
                  required
                />
              </div>

              <Button type="submit" className="w-full" size="lg">
                Gönder
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Şirketimiz</h3>
              <p className="text-gray-400">
                İşletmeniz için mükemmel dijital çözümler
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Bağlantılar</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Özellikler</a></li>
                <li><a href="#about" className="hover:text-white transition-colors">Hakkımızda</a></li>
                <li><a href="#contact" className="hover:text-white transition-colors">İletişim</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">İletişim</h3>
              <ul className="space-y-2 text-gray-400">
                <li>info@ornek.com</li>
                <li>+90 (555) 123-4567</li>
                <li>İstanbul, Türkiye</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; {new Date().getFullYear()} Şirket Adı. Tüm hakları saklıdır.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
