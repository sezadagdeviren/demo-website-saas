import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';

interface Props {
    searchParams: { q?: string };
}

export const dynamic = 'force-dynamic';

export default async function SearchPage({ searchParams }: Props) {
    const host = headers().get('host') || '';
    const config = await getSiteContent(host);
    const { q: query } = searchParams;

    if (!config) return notFound();

    const posts = query
        ? config.content.posts.filter((p) =>
            p.title.toLowerCase().includes(query.toLowerCase()) ||
            p.excerpt.toLowerCase().includes(query.toLowerCase()) ||
            p.category.toLowerCase().includes(query.toLowerCase())
        )
        : [];

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            <Header siteName={config.siteName} />

            <main className="pt-32 pb-32">
                <div className="max-w-6xl mx-auto px-6">
                    <header className="mb-20 space-y-8 border-b border-border pb-16">
                        <h1 className="text-4xl md:text-6xl font-serif font-medium text-foreground tracking-tightest leading-tight">
                            {query ? `Search results for "${query}"` : 'Institutional Search'}
                        </h1>
                        <div className="max-w-xl">
                            <form action="/search" method="GET" className="relative">
                                <input
                                    type="text"
                                    name="q"
                                    defaultValue={query}
                                    placeholder="Search the archive..."
                                    className="w-full bg-secondary/50 border border-border px-6 py-4 text-lg focus:outline-none focus:border-foreground transition-colors"
                                />
                                <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold uppercase tracking-widest px-4 border-l border-border">
                                    Enter
                                </button>
                            </form>
                        </div>
                    </header>

                    <section className="space-y-16">
                        {posts.length > 0 ? (
                            <div className="space-y-12">
                                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground border-b border-border pb-4">
                                    Found {posts.length} results
                                </h2>
                                {posts.map(post => {
                                    const author = config.content.authors.find(a => a.id === post.authorId);
                                    return (
                                        <article key={post.id} className="group border-b border-border/40 pb-12 last:border-0 transition-all">
                                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

                                                <div className="md:col-span-4 order-2 md:order-1">
                                                    <Link href={`/post/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-muted group-hover:opacity-90 transition-opacity">
                                                        <Image
                                                            src={post.image}
                                                            alt={post.title}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    </Link>
                                                </div>

                                                <div className="md:col-span-8 order-1 md:order-2 space-y-4">
                                                    <div className="flex items-center gap-4 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
                                                        <span className="text-foreground">{post.category}</span>
                                                        <span>•</span>
                                                        <span>{post.readTime} reading</span>
                                                    </div>
                                                    <Link href={`/post/${post.slug}`} className="block">
                                                        <h3 className="text-2xl md:text-3xl font-serif font-medium text-foreground tracking-tight group-hover:text-primary transition-colors">
                                                            {post.title}
                                                        </h3>
                                                    </Link>
                                                    <p className="text-base text-muted-foreground leading-relaxed line-clamp-2">
                                                        {post.excerpt}
                                                    </p>
                                                </div>

                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : query ? (
                            <div className="py-20 text-center border border-dashed border-border bg-secondary/10">
                                <p className="text-muted-foreground italic">No results found for your search query. Try broader keywords.</p>
                            </div>
                        ) : (
                            <div className="py-20 text-center border border-dashed border-border">
                                <p className="text-muted-foreground italic">Enter a keyword above to search our investigative archive.</p>
                            </div>
                        )}
                    </section>
                </div>
            </main>

            <Footer siteName={config.siteName} />
        </div>
    );
}
