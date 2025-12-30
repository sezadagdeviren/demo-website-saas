import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const host = headers().get('host') || '';
  const config = await getSiteContent(host);

  if (!config) return <div className="min-h-screen flex items-center justify-center bg-background text-foreground">Initialising...</div>;

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <Header siteName={config.siteName} />

      <main className="pt-32 pb-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">

            {/* Left Sidebar: Categories */}
            <aside className="lg:col-span-3 sticky top-32 hidden lg:block">
              <div className="space-y-12">
                <div>
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-6 border-b border-border pb-4">
                    Konu Başlıkları
                  </h2>
                  <nav className="flex flex-col gap-2">
                    <Link
                      href="/"
                      className="text-sm font-bold text-foreground py-2 border-l-2 border-foreground pl-4 -ml-px transition-all"
                    >
                      Tüm Yazılar
                    </Link>
                    {config.content.categories.map(cat => (
                      <Link
                        key={cat}
                        href={`/category/${cat.toLowerCase()}`}
                        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-2 pl-4 flex items-center justify-between group"
                      >
                        <span>{cat}</span>
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px]">→</span>
                      </Link>
                    ))}
                  </nav>
                </div>

                <div className="p-6 bg-secondary/30 border border-border/50">
                  <h3 className="text-xs font-bold mb-3 uppercase tracking-widest text-foreground">Kütüphane Erişimi</h3>
                  <p className="text-[11px] text-muted-foreground leading-relaxed mb-4">
                    Derinlemesine incelemeler ve araştırmalardan haberdar olmak için topluluğumuza katılın.
                  </p>
                  <button className="w-full py-2 bg-foreground text-background text-[10px] font-black uppercase tracking-widest hover:bg-foreground/90 transition-all">
                    Platforma Katıl
                  </button>
                </div>
              </div>
            </aside>

            {/* Right Column: Content Feed */}
            <div className="lg:col-span-9">
              <header className="mb-20 border-b border-border pb-12">
                <h1 className="text-4xl md:text-5xl font-serif font-medium mb-4 text-foreground tracking-tightest leading-tight">
                  {config.visual.heroTitle || config.siteName}
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl font-sans">
                  {config.visual.heroSubtitle || 'Technical insights, editorial deep dives, and digital strategy.'}
                </p>
              </header>

              <section className="space-y-20">
                {config.content.posts.map(post => {
                  const author = config.content.authors.find(a => a.id === post.authorId);
                  return (
                    <article key={post.id} className="group border-b border-border/40 pb-16 last:border-0 transition-all">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

                        {/* Thumbnail on the Right (Modern Stripe/Substack vibe) or Left (Classic) */}
                        {/* We'll put it on the Left for classic reading hierarchy as per user reference */}
                        <div className="md:col-span-4 order-2 md:order-1">
                          <Link href={`/post/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-muted group-hover:opacity-90 transition-opacity">
                            <Image
                              src={post.image}
                              alt={post.title}
                              fill
                              className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          </Link>
                        </div>

                        <div className="md:col-span-8 order-1 md:order-2 space-y-4">
                          <div className="flex items-center gap-4 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
                            <span className="text-foreground">{post.category}</span>
                            <span>•</span>
                            <span>{post.readTime} reading</span>
                          </div>

                          <Link href={`/post/${post.slug}`} className="block group/title">
                            <h3 className="text-2xl md:text-3xl font-serif font-medium text-foreground tracking-tight group-hover/title:text-primary transition-colors leading-[1.15]">
                              {post.title}
                            </h3>
                          </Link>

                          <p className="text-base text-muted-foreground leading-relaxed line-clamp-3">
                            {post.excerpt}
                          </p>

                          <div className="flex items-center gap-3 pt-2">
                            <div className="relative w-6 h-6 rounded-full overflow-hidden grayscale opacity-80">
                              <Image src={author?.photo || ''} alt={author?.name || ''} fill className="object-cover" />
                            </div>
                            <div className="flex items-center gap-2 text-[11px] font-semibold text-foreground">
                              <span>{author?.name}</span>
                              <span className="text-muted-foreground opacity-30">/</span>
                              <span className="text-muted-foreground font-medium">
                                {new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            </div>
                          </div>
                        </div>

                      </div>
                    </article>
                  );
                })}
              </section>
            </div>

            {/* Mobile Categories (Visible only on mobile) */}
            <div className="lg:hidden border-t border-border mt-12 pt-12 space-y-6">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Topics</h2>
              <div className="flex flex-wrap gap-2">
                {config.content.categories.map(cat => (
                  <Link key={cat} href={`/category/${cat.toLowerCase()}`} className="px-3 py-1.5 bg-secondary text-[10px] font-bold uppercase tracking-widest border border-border">
                    {cat}
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer siteName={config.siteName} />
    </div>
  );
}
