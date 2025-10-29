'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, ExternalLink, Star, Check } from 'lucide-react';
import Link from 'next/link';

interface Template {
  id: string;
  name: string;
  description: string;
  type: string;
  thumbnailUrl?: string;
  previewUrl?: string;
  features: string[];
  isActive: boolean;
  isPremium: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

interface TemplateDetailModalProps {
  template: Template | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TemplateDetailModal({ template, isOpen, onClose }: TemplateDetailModalProps) {
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  if (!template) return null;

  const handlePreview = () => {
    setIsPreviewLoading(true);
    // Preview logic here
    setTimeout(() => setIsPreviewLoading(false), 1000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold">{template.name}</DialogTitle>
              <DialogDescription className="mt-2 text-lg">
                {template.description}
              </DialogDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline">{template.type}</Badge>
              {template.isPremium && (
                <Badge className="bg-yellow-500 hover:bg-yellow-600">
                  <Star className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Template Preview */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Önizleme</h3>
            <Card>
              <CardContent className="p-0">
                <div className="relative">
                  <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 rounded-t-lg flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-6xl mb-4">🎨</div>
                      <p className="text-gray-600">Template Preview</p>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-10 transition-all duration-200 rounded-t-lg flex items-center justify-center">
                    <Button
                      onClick={handlePreview}
                      disabled={isPreviewLoading}
                      className="opacity-0 hover:opacity-100 transition-opacity"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      {isPreviewLoading ? 'Yükleniyor...' : 'Canlı Önizleme'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={handlePreview} disabled={isPreviewLoading}>
                <Eye className="h-4 w-4 mr-2" />
                Önizle
              </Button>
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" />
                Demo Görüntüle
              </Button>
            </div>
          </div>

          {/* Template Details */}
          <div className="space-y-6">
            {/* Features */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Özellikler</h3>
              <ul className="space-y-2">
                {template.features.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <Check className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                    <span className="text-sm text-gray-600">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technical Details */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Teknik Detaylar</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Kategori:</span>
                  <span className="font-medium">{template.type}</span>
                </div>
                <div className="flex justify-between">
                  <span>Durum:</span>
                  <Badge variant={template.isActive ? 'default' : 'secondary'}>
                    {template.isActive ? 'Aktif' : 'Pasif'}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>Güncelleme:</span>
                  <span className="font-medium">
                    {new Date(template.updatedAt).toLocaleDateString('tr-TR')}
                  </span>
                </div>
              </div>
            </div>

            {/* Metadata */}
            {template.metadata && Object.keys(template.metadata).length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Ek Bilgiler</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  {Object.entries(template.metadata).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="capitalize">{key}:</span>
                      <span className="font-medium">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mt-8 pt-6 border-t">
          <Link href={`/templates/${template.id}/preview`} className="flex-1">
            <Button className="w-full" size="lg">
              <Eye className="h-4 w-4 mr-2" />
              Detaylı Önizleme
            </Button>
          </Link>
          <Link href="/register" className="flex-1">
            <Button className="w-full" size="lg" variant="outline">
              Bu Şablonu Kullan
            </Button>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
