import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';

interface Props {
    params: { slug: string };
}

export const dynamic = 'force-dynamic';

export default async function CategoryPage({ params }: Props) {
    const host = headers().get('host') || '';
    const config = await getSiteContent(host);
    const { slug } = params;

    if (!config) return notFound();

    const categoryName = config.content.categories.find(
        (c) => c.toLowerCase() === slug.toLowerCase()
    );

    if (!categoryName && slug.toLowerCase() !== 'all') return notFound();

    const posts = slug.toLowerCase() === 'all'
        ? config.content.posts
        : config.content.posts.filter((p) => p.category.toLowerCase() === slug.toLowerCase());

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
                                        Discover by Topic
                                    </h2>
                                    <nav className="flex flex-col gap-2">
                                        <Link
                                            href="/"
                                            className="text-sm font-medium text-muted-foreground hover:text-foreground py-2 pl-4 transition-all"
                                        >
                                            All Posts
                                        </Link>
                                        {config.content.categories.map(cat => (
                                            <Link
                                                key={cat}
                                                href={`/category/${cat.toLowerCase()}`}
                                                className={`text-sm py-2 pl-4 flex items-center justify-between group transition-all ${cat.toLowerCase() === slug.toLowerCase()
                                                    ? 'font-bold text-foreground border-l-2 border-foreground -ml-px'
                                                    : 'font-medium text-muted-foreground hover:text-foreground'
                                                    }`}
                                            >
                                                <span>{cat}</span>
                                                <span className={`${cat.toLowerCase() === slug.toLowerCase() ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100 transition-opacity text-[10px]`}>→</span>
                                            </Link>
                                        ))}
                                    </nav>
                                </div>
                            </div>
                        </aside>

                        {/* Right Column: Category Content */}
                        <div className="lg:col-span-9">
                            <header className="mb-20 border-b border-border pb-12">
                                <span className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground mb-4 block">Archive / Category</span>
                                <h1 className="text-4xl md:text-5xl font-serif font-medium mb-4 text-foreground tracking-tightest leading-tight">
                                    {categoryName || 'All Topics'}
                                </h1>
                                <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl font-sans">
                                    Current articles, reports and investigations filed under {categoryName || 'all categories'}.
                                </p>
                            </header>

                            <section className="space-y-20">
                                {posts.length > 0 ? (
                                    posts.map(post => {
                                        const author = config.content.authors.find(a => a.id === post.authorId);
                                        return (
                                            <article key={post.id} className="group border-b border-border/40 pb-16 last:border-0 transition-all">
                                                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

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
                                    })
                                ) : (
                                    <div className="py-20 text-center border border-dashed border-border">
                                        <p className="text-muted-foreground italic">No articles found in this category.</p>
                                    </div>
                                )}
                            </section>
                        </div>

                    </div>
                </div>
            </main>

            <Footer siteName={config.siteName} />
        </div>
    );
}
