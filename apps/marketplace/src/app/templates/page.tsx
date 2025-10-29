'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Eye, Star } from 'lucide-react';
import { TemplatesGridSkeleton } from '@/components/ui/skeleton';

const categories = ['Tümü', 'E-ticaret', 'Landing', 'Portfolio', 'Blog'];

export default function TemplatesPage() {
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { templates, loading, error } = useTemplates(selectedCategory === 'Tümü' ? undefined : selectedCategory);

  const handleTemplateClick = (template: any) => {
    setSelectedTemplate(template);
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <div className="bg-white py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          {/* Header */}
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Şablon Galerisi
            </h2>
            <p className="mt-4 text-lg leading-8 text-gray-600">
              İşinize uygun profesyonel şablonu seçin ve dakikalar içinde web sitenizi oluşturun
            </p>
          </div>

          {/* Category Filter Skeleton */}
          <div className="mt-16 flex flex-wrap justify-center gap-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-10 w-20 bg-gray-200 rounded-full animate-pulse" />
            ))}
          </div>

          {/* Templates Grid Skeleton */}
          <div className="mt-16">
            <TemplatesGridSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center">
            <div className="text-6xl mb-4">😞</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Hata Oluştu</h2>
            <p className="text-gray-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Şablon Galerisi
          </h2>
          <p className="mt-4 text-lg leading-8 text-gray-600">
            İşinize uygun profesyonel şablonu seçin ve dakikalar içinde web sitenizi oluşturun
          </p>
        </div>

        {/* Category Filter */}
        <div className="mt-16 flex flex-wrap justify-center gap-4">
          {categories.map((category) => (
            <Button
              key={category}
              variant={category === selectedCategory ? 'default' : 'outline'}
              className="rounded-full"
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Templates Grid */}
        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <Card key={template.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              {/* Template Image */}
              <div className="relative h-48 bg-gradient-to-br from-indigo-500 to-purple-600">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-white text-6xl opacity-50">🎨</div>
                </div>
                <Badge className="absolute top-4 left-4">
                  {template.isPremium ? 'Premium' : 'Ücretsiz'}
                </Badge>
                {template.isPremium && (
                  <Badge className="absolute top-4 right-4 bg-yellow-500 hover:bg-yellow-600">
                    <Star className="h-3 w-3 mr-1" />
                    Popüler
                  </Badge>
                )}
              </div>

              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{template.name}</CardTitle>
                  <Badge variant="outline">{template.type}</Badge>
                </div>
                <CardDescription>{template.description}</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-gray-700">Özellikler:</p>
                  <ul className="grid grid-cols-2 gap-2">
                    {template.features.slice(0, 4).map((feature) => (
                      <li key={feature} className="flex items-center text-sm text-gray-600">
                        <span className="mr-2">✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>

              <CardFooter className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => handleTemplateClick(template)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Detaylar
                </Button>
                <Link href="/register" className="flex-1">
                  <Button className="w-full">Kullan</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-20 text-center">
          <h3 className="text-2xl font-bold text-gray-900">
            Aradığınızı bulamadınız mı?
          </h3>
          <p className="mt-4 text-lg text-gray-600">
            Daha fazla şablon yakında geliyor. Haberdar olmak için üye olun.
          </p>
          <div className="mt-8">
            <Link href="/register">
              <Button size="lg">Ücretsiz Üye Ol</Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Template Detail Modal */}
      <TemplateDetailModal
        template={selectedTemplate}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}