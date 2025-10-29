'use client';

import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Eye, Edit, Trash2, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Mock data - gerçek uygulamada API'den gelecek
const mockSites = [
  {
    id: '1',
    name: 'E-ticaret Sitem',
    url: 'https://eticaret-demo.vercel.app',
    template: 'E-ticaret Pro',
    status: 'active',
    lastUpdated: '2024-01-15',
    visitors: 1250,
  },
  {
    id: '2',
    name: 'Portfolio Sitem',
    url: 'https://portfolio-demo.vercel.app',
    template: 'Portfolio Modern',
    status: 'draft',
    lastUpdated: '2024-01-10',
    visitors: 340,
  },
];

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading, requireAuth } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Hoş geldiniz, {user?.name}!
          </h1>
          <p className="mt-2 text-gray-600">
            Demo sitelerinizi yönetin ve yeni projeler oluşturun.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Site</CardTitle>
              <span className="text-2xl">📊</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockSites.length}</div>
              <p className="text-xs text-muted-foreground">
                +1 bu ay
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Ziyaretçi</CardTitle>
              <span className="text-2xl">👥</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {mockSites.reduce((sum, site) => sum + site.visitors, 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                +12% bu ay
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aktif Site</CardTitle>
              <span className="text-2xl">✅</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {mockSites.filter(site => site.status === 'active').length}
              </div>
              <p className="text-xs text-muted-foreground">
                {mockSites.filter(site => site.status === 'draft').length} taslak
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <Link href="/templates">
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Yeni Site Oluştur
            </Button>
          </Link>
          <Link href="/templates">
            <Button variant="outline" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Şablonları Görüntüle
            </Button>
          </Link>
        </div>

        {/* Sites List */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900">Sitelerim</h2>
          
          {mockSites.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <div className="text-6xl mb-4">🚀</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Henüz site oluşturmadınız
                </h3>
                <p className="text-gray-600 mb-6">
                  İlk demo sitenizi oluşturmak için bir şablon seçin.
                </p>
                <Link href="/templates">
                  <Button>Şablonları Görüntüle</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {mockSites.map((site) => (
                <Card key={site.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-xl">{site.name}</CardTitle>
                        <CardDescription className="mt-1">
                          {site.template} • Son güncelleme: {site.lastUpdated}
                        </CardDescription>
                      </div>
                      <Badge variant={site.status === 'active' ? 'default' : 'secondary'}>
                        {site.status === 'active' ? 'Aktif' : 'Taslak'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">URL:</span>{' '}
                          <a
                            href={site.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-500 flex items-center gap-1"
                          >
                            {site.url}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Ziyaretçi:</span> {site.visitors.toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          Görüntüle
                        </Button>
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4 mr-1" />
                          Düzenle
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">
                          <Trash2 className="h-4 w-4 mr-1" />
                          Sil
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}