'use client';

import { useAuth } from '@/hooks/useAuth';
import { useSites } from '@/hooks/useSites';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Eye, Edit, Trash2, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { sites, stats, loading: sitesLoading, error, deleteSite } = useSites();
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  const handleDelete = async (id: string) => {
    if (!confirm('Bu siteyi silmek istediğinizden emin misiniz?')) return;

    try {
      setDeletingId(id);
      await deleteSite(id);
    } catch (err) {
      alert('Site silinirken bir hata oluştu');
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || sitesLoading) {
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

        {error && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-md">
            <p className="text-sm">{error}</p>
            <p className="text-xs mt-1">Veriler yüklenemediği için boş liste gösteriliyor.</p>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Site</CardTitle>
              <span className="text-2xl">📊</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSites}</div>
              <p className="text-xs text-muted-foreground">
                Toplam oluşturulan site sayısı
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
                {stats.totalVisitors.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Yakında aktif olacak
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
                {stats.activeSites}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.draftSites} pasif site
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

          {sites.length === 0 ? (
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
              {sites.map((site) => (
                <Card key={site.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-xl">{site.name}</CardTitle>
                        <CardDescription className="mt-1">
                          {site.subdomain}.demosaas.com • {new Date(site.createdAt).toLocaleDateString('tr-TR')}
                        </CardDescription>
                      </div>
                      <Badge variant={site.status === 'ACTIVE' ? 'default' : 'secondary'}>
                        {site.status === 'ACTIVE' ? 'Aktif' : 'Pasif'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">URL:</span>{' '}
                          <a
                            href={`https://${site.subdomain}.demosaas.com`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-500 flex items-center gap-1"
                          >
                            {site.customDomain || `${site.subdomain}.demosaas.com`}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Template ID:</span> {site.templateId}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" asChild>
                          <a href={`https://${site.subdomain}.demosaas.com`} target="_blank">
                            <Eye className="h-4 w-4 mr-1" />
                            Görüntüle
                          </a>
                        </Button>
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/dashboard/sites/${site.id}/settings`}>
                            <Edit className="h-4 w-4 mr-1" />
                            Düzenle
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDelete(site.id)}
                          disabled={deletingId === site.id}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          {deletingId === site.id ? 'Siliniyor...' : 'Sil'}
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