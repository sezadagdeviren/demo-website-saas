export default function CookiesPage() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">Çerez Politikası</h1>

            <div className="prose prose-indigo max-w-none">
                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">1. Çerez Nedir?</h2>
                    <p className="text-gray-600">
                        Çerezler, web sitemizi ziyaret ettiğinizde tarayıcınıza kaydedilen küçük metin dosyalarıdır. Sizi tanımamıza ve deneyiminizi kişiselleştirmemize yardımcı olurlar.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">2. Hangi Çerezleri Kullanıyoruz?</h2>
                    <ul className="list-disc pl-6 text-gray-600 space-y-2">
                        <li><strong>Zorunlu Çerezler:</strong> Sitenin temel fonksiyonları (giriş yapma, sepet vb.) için gereklidir.</li>
                        <li><strong>Analitik Çerezler:</strong> Sitemizin nasıl kullanıldığını anlamak ve performansı ölçmek için kullanılır.</li>
                        <li><strong>Fonksiyonel Çerezler:</strong> Tercihlerinizi (dil, tema vb.) hatırlamak için kullanılır.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">3. Çerezleri Nasıl Kontrol Edebilirsiniz?</h2>
                    <p className="text-gray-600">
                        Çoğu tarayıcı çerezleri kabul edecek şekilde ayarlanmıştır. Çerezleri reddetmek veya yönetmek isterseniz tarayıcı ayarlarınızdan bu değişiklikleri yapabilirsiniz.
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
