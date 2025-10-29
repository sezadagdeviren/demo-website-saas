import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';
import Link from 'next/link';

const plans = [
  {
    name: 'Ücretsiz',
    price: '₺0',
    period: '/ay',
    description: 'Başlangıç için mükemmel',
    features: [
      '1 demo site',
      'Temel şablonlar',
      '5GB depolama',
      'Email desteği',
      'Temel analitik',
    ],
    limitations: [
      'Özel alan adı yok',
      'Gelişmiş özellikler yok',
    ],
    cta: 'Ücretsiz Başla',
    href: '/register',
    popular: false,
  },
  {
    name: 'Pro',
    price: '₺99',
    period: '/ay',
    description: 'Büyüyen işletmeler için',
    features: [
      '5 demo site',
      'Tüm şablonlar',
      '50GB depolama',
      'Öncelikli destek',
      'Gelişmiş analitik',
      'Özel alan adı',
      'API erişimi',
      'Özel tema',
    ],
    limitations: [],
    cta: 'Pro\'ya Geç',
    href: '/register?plan=pro',
    popular: true,
  },
  {
    name: 'İşletme',
    price: '₺299',
    period: '/ay',
    description: 'Büyük ekipler için',
    features: [
      'Sınırsız demo site',
      'Tüm şablonlar + özel',
      '500GB depolama',
      '7/24 destek',
      'Gelişmiş analitik',
      'Çoklu alan adı',
      'API erişimi',
      'Özel tema',
      'Ekip yönetimi',
      'SSO entegrasyonu',
      'Özel eğitim',
    ],
    limitations: [],
    cta: 'İşletme\'ye Geç',
    href: '/register?plan=enterprise',
    popular: false,
  },
];

const faqs = [
  {
    question: 'Plan değişikliği yapabilir miyim?',
    answer: 'Evet, istediğiniz zaman planınızı yükseltebilir veya düşürebilirsiniz. Değişiklikler anında geçerli olur.',
  },
  {
    question: 'İptal ettiğimde ne olur?',
    answer: 'İptal ettiğinizde hesabınız ücretsiz plana düşer. Mevcut siteleriniz korunur ancak bazı özellikler kısıtlanır.',
  },
  {
    question: 'Kredi kartı bilgilerim güvenli mi?',
    answer: 'Evet, tüm ödeme bilgileriniz SSL şifreleme ile korunur ve güvenli ödeme sağlayıcıları kullanırız.',
  },
  {
    question: '14 günlük ücretsiz deneme var mı?',
    answer: 'Evet, tüm ücretli planlar için 14 günlük ücretsiz deneme sunuyoruz. Kredi kartı bilgisi gerektirmez.',
  },
];

export default function PricingPage() {
  return (
    <div className="bg-white">
      {/* Header */}
      <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Basit, şeffaf fiyatlandırma
          </h2>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            İhtiyacınıza uygun planı seçin. İstediğiniz zaman değiştirebilirsiniz.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="mx-auto mt-16 grid max-w-lg grid-cols-1 gap-y-6 sm:mt-20 sm:max-w-none sm:grid-cols-3 sm:gap-x-6 lg:gap-x-8">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`relative ${
                plan.popular
                  ? 'ring-2 ring-indigo-600 shadow-lg'
                  : 'ring-1 ring-gray-200'
              }`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600">
                  En Popüler
                </Badge>
              )}
              
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-gray-900">
                    {plan.price}
                  </span>
                  <span className="text-lg text-gray-500">{plan.period}</span>
                </div>
                <CardDescription className="mt-2 text-base">
                  {plan.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start">
                      <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                  {plan.limitations.map((limitation) => (
                    <li key={limitation} className="flex items-start">
                      <span className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0 text-gray-400">✗</span>
                      <span className="text-sm text-gray-400">{limitation}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Link href={plan.href} className="w-full">
                  <Button
                    className={`w-full ${
                      plan.popular
                        ? 'bg-indigo-600 hover:bg-indigo-700'
                        : ''
                    }`}
                    variant={plan.popular ? 'default' : 'outline'}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mx-auto mt-24 max-w-4xl">
          <h3 className="text-2xl font-bold text-center text-gray-900 mb-12">
            Sıkça Sorulan Sorular
          </h3>
          <div className="space-y-8">
            {faqs.map((faq, index) => (
              <div key={index} className="border-b border-gray-200 pb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                  {faq.question}
                </h4>
                <p className="text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Hala emin değil misiniz?
          </h3>
          <p className="text-lg text-gray-600 mb-8">
            Ücretsiz deneme ile başlayın ve 14 gün boyunca tüm özellikleri test edin.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg">14 Gün Ücretsiz Dene</Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline">
                İletişime Geç
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}