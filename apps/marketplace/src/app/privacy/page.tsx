export default function PrivacyPage() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">Gizlilik Politikası</h1>

            <div className="prose prose-indigo max-w-none">
                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">1. Veri Toplama</h2>
                    <p className="text-gray-600">
                        Kayıt olurken ve servisimizi kullanırken adınız, e-posta adresiniz ve kullanım verileriniz gibi bilgileri topluyoruz.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">2. Veri Kullanımı</h2>
                    <p className="text-gray-600">
                        Topladığımız verileri servislerimizi iyileştirmek, size destek sağlamak ve önemli güncellemeleri bildirmek için kullanıyoruz.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">3. Veri Güvenliği</h2>
                    <p className="text-gray-600">
                        Verilerinizi korumak için endüstri standardı güvenlik önlemleri uyguluyoruz. Ancak internet üzerinden iletilen hiçbir yöntemin %100 güvenli olmadığını belirtmek isteriz.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">4. Çerezler</h2>
                    <p className="text-gray-600">
                        Deneyiminizi geliştirmek için çerezler (cookies) kullanıyoruz. Tarayıcı ayarlarınızdan çerezleri yönetebilirsiniz.
                    </p>
                </section>

                <section>
                    <p className="text-sm text-gray-400 mt-12">
                        Son güncelleme: 1 Ocak 2024
                    </p>
                </section>
            </div>
        </div>
    );
}
