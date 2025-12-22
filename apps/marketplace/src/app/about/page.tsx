export default function AboutPage() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">Hakkımızda</h1>

            <div className="prose prose-indigo max-w-none">
                <p className="text-lg text-gray-600 mb-6">
                    DemoSaaS, herkesin profesyonel bir web sitesine sahip olmasını kolaylaştırmak için kuruldu.
                </p>

                <section className="mb-12">
                    <h2 className="text-2xl font-semibold mb-4">Misyonumuz</h2>
                    <p className="text-gray-600">
                        Karmaşık teknik süreçleri basitleştirerek, girişimcilerin ve işletmelerin dijital dünyada hızlıca yer almalarını sağlamak. Dakikalar içinde, kod yazmadan profesyonel sonuçlar sunuyoruz.
                    </p>
                </section>

                <section className="mb-12">
                    <h2 className="text-2xl font-semibold mb-4">Neden DemoSaaS?</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="p-6 bg-gray-50 rounded-xl">
                            <h3 className="font-bold mb-2">Hız</h3>
                            <p className="text-sm text-gray-600">Altyapı kurmakla uğraşmayın, hazır şablonlarla anında yayına geçin.</p>
                        </div>
                        <div className="p-6 bg-gray-50 rounded-xl">
                            <h3 className="font-bold mb-2">Esneklik</h3>
                            <p className="text-sm text-gray-600">İhtiyacınıza göre özelleştirilebilir e-ticaret, blog ve portfolyo şablonları.</p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
