import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';

interface Props {
    params: { tag: string };
}

export const dynamic = 'force-dynamic';

export default async function TagDetailPage({ params }: Props) {
    const host = headers().get('host') || '';
    const config = await getSiteContent(host);
    const { tag: tagSlug } = params;

    if (!config) return notFound();

    // Find the actual tag name from the posts (slug-to-tag matching)
    const allTags = new Set<string>();
    config.content.posts.forEach(p => p.tags.forEach(t => allTags.add(t)));

    const tagName = Array.from(allTags).find(
        (t) => t.toLowerCase().replace(/\s+/g, '-') === tagSlug.toLowerCase()
    );

    if (!tagName) return notFound();

    const posts = config.content.posts.filter((p) =>
        p.tags.some(t => t.toLowerCase().replace(/\s+/g, '-') === tagSlug.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            <Header siteName={config.siteName} />

            <main className="pt-32 pb-32">
                <div className="max-w-6xl mx-auto px-6">
                    <header className="mb-20 border-b border-border pb-12">
                        <span className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground mb-4 block">Archive / Keyword Index</span>
                        <h1 className="text-4xl md:text-5xl font-serif font-medium mb-4 text-foreground tracking-tightest leading-tight">
                            Filed under: {tagName}
                        </h1>
                        <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl font-sans">
                            Collection of investigative reports and strategic analysis tagged with {tagName}.
                        </p>
                    </header>

                    <section className="space-y-16">
                        {posts.map(post => {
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

                                            <div className="flex items-center gap-2 pt-2 text-[11px] font-semibold">
                                                {post.tags.map(t => (
                                                    <Link key={t} href={`/tags/${t.toLowerCase().replace(/\s+/g, '-')}`} className="text-muted-foreground hover:text-foreground transition-colors">
                                                        #{t}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>

                                    </div>
                                </article>
                            );
                        })}
                    </section>
                </div>
            </main>

            <Footer siteName={config.siteName} />
        </div>
    );
}
