'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { TemplatesGridSkeleton } from '@/components/ui/skeleton';
import { useTemplates } from '@/hooks/useTemplates';
import { useCart } from '@/components/providers/CartProvider';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const categories = ['Tümü', 'E-ticaret', 'Landing', 'Portfolio', 'Blog'];

export default function TemplatesPage() {
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const { addToCart } = useCart();
  const router = useRouter();

  const { allTemplates, templates, loading, error } = useTemplates(selectedCategory === 'Tümü' ? undefined : selectedCategory);

  const getCategoryCount = (category: string) => {
    if (category === 'Tümü') return allTemplates.length;
    return allTemplates.filter(t => t.type === category).length;
  };

  if (loading) {
    return (
      <div className="bg-white min-h-screen pt-32 lg:pt-48 px-6 pb-32">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[250px_1fr] gap-20">
          <div className="space-y-6">
            <div className="h-8 w-32 bg-zinc-100 animate-pulse rounded-lg mb-10"></div>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-6 w-full bg-zinc-50 animate-pulse rounded-lg"></div>
            ))}
          </div>
          <div>
            <TemplatesGridSkeleton />
          </div>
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
    <div className="bg-white min-h-screen pt-32 lg:pt-40 px-6 pb-40">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-[250px_1fr] gap-x-20">
          {/* Left Sidebar: Categories */}
          <aside className="mb-20 lg:mb-0">
            <div className="sticky top-40">
              <h2 className="font-serif text-2xl text-zinc-900 mb-12 tracking-tight">Kategoriler</h2>
              <nav className="space-y-4">
                {categories.map((category) => {
                  const count = getCategoryCount(category);
                  const isActive = selectedCategory === category;

                  return (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={cn(
                        "flex items-center justify-between w-full group transition-all duration-300",
                        isActive ? "text-zinc-900" : "text-zinc-400 hover:text-zinc-600"
                      )}
                    >
                      <span className={cn(
                        "font-sans text-sm font-medium tracking-tight",
                        isActive && "underline underline-offset-8"
                      )}>
                        {category}
                      </span>
                      <span className="font-sans text-[10px] font-bold text-zinc-300 group-hover:text-zinc-400">
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-24 p-8 bg-zinc-50 rounded-[2rem] border border-zinc-100 hidden lg:block">
                <p className="font-serif italic text-zinc-500 text-sm leading-relaxed">
                  "Sadeleşmek, en yüksek sofistike olma biçimidir."
                </p>
                <p className="mt-4 font-sans text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
                  — Da Vinci
                </p>
              </div>
            </div>
          </aside>

          {/* Right Column: Templates Grid */}
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-24">
              {templates.map((template) => (
                <div key={template.id} className="group cursor-pointer">
                  {/* Image Container */}
                  <div className="aspect-[4/5] bg-zinc-50 rounded-[2.5rem] overflow-hidden border border-zinc-100 relative mb-8 group-hover:shadow-2xl group-hover:shadow-zinc-200 transition-all duration-700">
                    <div className="absolute inset-0 bg-gradient-to-tr from-zinc-100/50 to-transparent"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-serif text-[8rem] text-zinc-200 select-none group-hover:scale-110 group-hover:rotate-6 transition-transform duration-1000">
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
                    <h3 className="font-serif text-3xl text-zinc-900 tracking-tight mb-3 group-hover:translate-x-1 transition-transform duration-500">
                      {template.name}
                    </h3>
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

            {/* Empty State */}
            {templates.length === 0 && (
              <div className="py-40 text-center bg-zinc-50 rounded-[3rem] border border-zinc-100">
                <p className="font-serif text-2xl text-zinc-400 italic">Bu kategoride henüz şablon bulunmuyor.</p>
              </div>
            )}

            {/* Bottom CTA */}
            <div className="mt-40 border-t border-zinc-100 pt-32 text-center lg:text-left">
              <h3 className="font-serif text-4xl text-zinc-900 mb-6 tracking-tight">Size Özel Bir Tasarım</h3>
              <p className="font-sans text-zinc-500 max-w-xl mb-12 text-lg">
                Markanıza özel butik bir dijital kimlik kurgulamak isterseniz bizimle iletişime geçebilirsiniz.
              </p>
              <Link href="/register">
                <Button className="h-16 px-12 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 transition-all duration-300 text-base font-medium shadow-2xl">
                  Bize Katılın
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}