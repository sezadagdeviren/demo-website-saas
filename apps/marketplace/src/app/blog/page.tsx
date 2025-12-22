import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function BlogPage() {
    const posts = [
        {
            id: 1,
            title: 'SaaS Platformu Kurarken Bilmeniz Gerekenler',
            excerpt: 'Doğru altyapı seçimi ve kullanıcı deneyimi için kritik ipuçları.',
            date: '10 Mart 2024',
            category: 'Girişimcilik'
        },
        {
            id: 2,
            title: 'E-ticaret Sitenizi Nasıl Optimize Edersiniz?',
            excerpt: 'Dönüşüm oranlarını artırmak için uygulayabileceğiniz 5 strateji.',
            date: '5 Mart 2024',
            category: 'E-ticaret'
        },
        {
            id: 3,
            title: 'Modern Web Tasarım Trendleri 2024',
            excerpt: 'Bu yılın öne çıkan tasarım dilleri ve kullanıcı alışkanlıkları.',
            date: '1 Mart 2024',
            category: 'Tasarım'
        }
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="text-center mb-12">
                <h1 className="text-3xl font-bold mb-4">Blog</h1>
                <p className="text-gray-600">Teknoloji, tasarım ve ürün geliştirmeye dair her şey.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {posts.map((post) => (
                    <Card key={post.id} className="hover:shadow-lg transition-shadow">
                        <CardHeader>
                            <div className="text-xs font-semibold text-indigo-600 mb-2 uppercase tracking-wider">{post.category}</div>
                            <CardTitle className="text-xl">
                                <Link href={`/blog/${post.id}`} className="hover:text-indigo-600 transition-colors">
                                    {post.title}
                                </Link>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-gray-600 text-sm mb-4">{post.excerpt}</p>
                            <div className="text-xs text-gray-400">{post.date}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
