'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Eye, ShoppingBag } from 'lucide-react';
import { TemplatesGridSkeleton } from '@/components/ui/skeleton';
import { useTemplates } from '@/hooks/useTemplates';
import { useCart } from '@/components/providers/CartProvider';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const categories = ['Tümü', 'E-ticaret', 'Landing', 'Portfolio', 'Blog'];

export default function TemplatesPage() {
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const { addToCart, items } = useCart();
  const router = useRouter();

  const { templates, loading, error } = useTemplates(selectedCategory === 'Tümü' ? undefined : selectedCategory);

  if (loading) {
    return (
      <div className="bg-white min-h-screen pt-32 lg:pt-48 px-6 pb-32">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <div className="h-14 w-64 bg-zinc-100 animate-pulse mb-6 rounded-lg"></div>
            <div className="h-6 w-full bg-zinc-50 animate-pulse mb-12 rounded-lg max-w-xl"></div>
          </div>
          <div className="flex gap-4 mb-20">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-10 w-24 bg-zinc-50 rounded-full animate-pulse" />
            ))}
          </div>
          <TemplatesGridSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white min-h-screen pt-32 lg:pt-48 px-6">
        <div className="max-w-7xl mx-auto text-center py-20 bg-zinc-50 rounded-[3rem] border border-zinc-100">
          <div className="text-4xl mb-6">×</div>
          <h2 className="font-serif text-2xl text-zinc-900 mb-4 tracking-tight">İçerik Yüklenemedi</h2>
          <p className="font-sans text-zinc-500 max-w-md mx-auto">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pt-32 lg:pt-48 px-6 pb-40">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="max-w-3xl mb-24">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 rounded-full bg-zinc-100 text-zinc-600 text-[10px] font-bold tracking-widest uppercase">
            <span>Koleksiyon 2024</span>
          </div>
          <h1 className="font-serif text-5xl md:text-7xl text-zinc-900 tracking-tighter leading-none mb-10">
            Kusursuz <br /><span className="italic text-zinc-400">Şablonlar</span>.
          </h1>
          <p className="font-sans text-lg md:text-xl text-zinc-500 leading-relaxed max-w-2xl">
            İşiniz için titizlikle tasarlanmış, performans odaklı ve estetik web çözümlerini keşfedin.
            Her şablon markanızın özgünlüğünü yansıtmak üzere modernize edildi.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-20">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "px-8 py-3 rounded-full text-sm font-medium transition-all duration-300 border",
                selectedCategory === category
                  ? "bg-zinc-900 border-zinc-900 text-white shadow-xl shadow-zinc-200"
                  : "bg-white border-zinc-100 text-zinc-500 hover:border-zinc-300 hover:text-zinc-900"
              )}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-20">
          {templates.map((template) => (
            <div key={template.id} className="group cursor-pointer">
              {/* Image Container */}
              <div className="aspect-[4/5] bg-zinc-50 rounded-[2.5rem] overflow-hidden border border-zinc-100 relative mb-8 group-hover:shadow-2xl group-hover:shadow-zinc-200 transition-all duration-700">
                <div className="absolute inset-0 bg-gradient-to-tr from-zinc-100/50 to-transparent"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-serif text-[10rem] text-zinc-200 select-none group-hover:scale-110 group-hover:rotate-6 transition-transform duration-1000">
                    {template.name.charAt(0)}
                  </span>
                </div>

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

                {/* Floating Badge */}
                <div className="absolute top-8 left-8">
                  <div className="px-4 py-1.5 bg-white/90 backdrop-blur-md rounded-full border border-white/20 text-[10px] font-bold uppercase tracking-widest text-zinc-900 shadow-sm">
                    {template.type}
                  </div>
                </div>
              </div>

              {/* Text Info */}
              <div className="px-4">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-serif text-3xl text-zinc-900 tracking-tight group-hover:translate-x-1 transition-transform duration-500">{template.name}</h3>
                </div>
                <p className="font-sans text-zinc-500 text-sm leading-relaxed mb-8 line-clamp-2">
                  {template.description}
                </p>

                <div className="flex items-center gap-3">
                  <Link href={`/templates/${template.id}`} className="flex-1">
                    <Button variant="outline" className="w-full h-12 rounded-full border-zinc-200 text-zinc-900 hover:bg-zinc-900 hover:text-white transition-all duration-500">
                      Önizleme
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    className="h-12 w-12 rounded-full border border-zinc-100 p-0 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50 hover:border-zinc-900 transition-all duration-500"
                    onClick={(e) => {
                      e.preventDefault();
                      addToCart(template);
                    }}
                  >
                    <ShoppingBag className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-40 border-t border-zinc-100 pt-32 text-center">
          <h3 className="font-serif text-4xl text-zinc-900 mb-6 tracking-tight">Sizin Vizyonunuz, Bizim Tasarımımız</h3>
          <p className="font-sans text-zinc-500 max-w-xl mx-auto mb-12 text-lg">
            Mevcut şablonlar dışında markanıza özel bir dokunuş mu arıyorsunuz? Dijital varlığınızı birlikte kurgulayalım.
          </p>
          <Link href="/register">
            <Button className="h-16 px-12 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 transition-all duration-300 text-base font-medium shadow-2xl">
              Hemen Hesabınızı Oluşturun
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}