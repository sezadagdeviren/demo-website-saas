export default function TermsPage() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">Kullanım Şartları</h1>

            <div className="prose prose-indigo max-w-none">
                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">1. Kabul Edilme</h2>
                    <p className="text-gray-600">
                        DemoSaaS platformunu kullanarak, bu kullanım şartlarını kabul etmiş sayılırsınız. Şartları kabul etmiyorsanız lütfen servisimizi kullanmayın.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">2. Servis Kullanımı</h2>
                    <p className="text-gray-600">
                        Kullanıcılar, platformu yalnızca yasal amaçlar doğrultusunda kullanmalıdır. Başkalarının haklarını ihlal eden veya servisin işleyişini bozan faaliyetler yasaktır.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">3. Hesap Güvenliği</h2>
                    <p className="text-gray-600">
                        Hesap bilgilerinizin gizliliğini korumak sizin sorumluluğunuzdadır. Hesabınız üzerinden yapılan tüm işlemlerden siz sorumlu olursunuz.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">4. Fikri Mülkiyet</h2>
                    <p className="text-gray-600">
                        DemoSaaS üzerindeki tüm içerikler, logolar ve yazılımlar DemoSaaS&apos;a aittir ve telif hakları ile korunmaktadır.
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
