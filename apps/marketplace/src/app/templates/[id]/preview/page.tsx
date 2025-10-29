'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ExternalLink, Star, Check, Eye } from 'lucide-react';
import { useTemplate } from '@/hooks/useTemplates';
import Link from 'next/link';

export default function TemplatePreviewPage() {
  const params = useParams();
  const router = useRouter();
  const templateId = params.id as string;
  const { template, loading, error } = useTemplate(templateId);
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Şablon yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😞</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Şablon Bulunamadı</h1>
          <p className="text-gray-600 mb-6">{error || 'Aradığınız şablon mevcut değil.'}</p>
          <div className="flex gap-4 justify-center">
            <Button onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Geri Dön
            </Button>
            <Link href="/templates">
              <Button variant="outline">Tüm Şablonlar</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.back()}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Geri
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{template.name}</h1>
                <p className="text-sm text-gray-600">{template.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline">{template.type}</Badge>
              {template.isPremium && (
                <Badge className="bg-yellow-500 hover:bg-yellow-600">
                  <Star className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              )}
              <Button
                onClick={() => setIsFullscreen(!isFullscreen)}
                variant="outline"
                size="sm"
              >
                <Eye className="h-4 w-4 mr-2" />
                {isFullscreen ? 'Küçült' : 'Tam Ekran'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Preview Area */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Canlı Önizleme
                </CardTitle>
                <CardDescription>
                  Şablonun nasıl göründüğünü buradan görebilirsiniz
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className={`relative bg-white rounded-lg border-2 border-gray-200 ${isFullscreen ? 'fixed inset-4 z-50' : ''}`}>
                  {/* Mock Preview */}
                  <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-8xl mb-6">🎨</div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        {template.name} Önizlemesi
                      </h2>
                      <p className="text-gray-600 mb-4">
                        Bu şablonun canlı önizlemesi burada görünecek
                      </p>
                      <div className="flex gap-2 justify-center">
                        <Button size="sm" variant="outline">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Demo Site
                        </Button>
                        <Button size="sm">
                          Bu Şablonu Kullan
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Preview Controls */}
                  <div className="absolute top-4 right-4 flex gap-2">
                    <Button size="sm" variant="outline">
                      📱 Mobil
                    </Button>
                    <Button size="sm" variant="outline">
                      💻 Desktop
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Template Info */}
          <div className="space-y-6">
            {/* Features */}
            <Card>
              <CardHeader>
                <CardTitle>Özellikler</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {template.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <Check className="h-4 w-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Technical Info */}
            <Card>
              <CardHeader>
                <CardTitle>Teknik Bilgiler</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Kategori:</span>
                  <Badge variant="outline">{template.type}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Durum:</span>
                  <Badge variant={template.isActive ? 'default' : 'secondary'}>
                    {template.isActive ? 'Aktif' : 'Pasif'}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Güncelleme:</span>
                  <span className="font-medium">
                    {new Date(template.updatedAt).toLocaleDateString('tr-TR')}
                  </span>
                </div>
                {template.isPremium && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tip:</span>
                    <Badge className="bg-yellow-500 hover:bg-yellow-600">
                      <Star className="h-3 w-3 mr-1" />
                      Premium
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Hızlı İşlemler</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/register" className="w-full">
                  <Button className="w-full">
                    Bu Şablonu Kullan
                  </Button>
                </Link>
                <Button variant="outline" className="w-full">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Demo Siteyi Görüntüle
                </Button>
                <Button variant="outline" className="w-full">
                  Favorilere Ekle
                </Button>
              </CardContent>
            </Card>

            {/* Related Templates */}
            <Card>
              <CardHeader>
                <CardTitle>Benzer Şablonlar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center">
                      <span className="text-xl">🛒</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">E-ticaret Pro</p>
                      <p className="text-xs text-gray-600">Benzer özellikler</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center">
                      <span className="text-xl">📝</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">Blog Modern</p>
                      <p className="text-xs text-gray-600">Aynı kategori</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
