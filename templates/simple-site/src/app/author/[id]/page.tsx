import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';

interface Props {
    params: { id: string };
}

export const dynamic = 'force-dynamic';

export default async function AuthorPage({ params }: Props) {
    const host = headers().get('host') || '';
    const config = await getSiteContent(host);
    const { id } = params;

    if (!config) return notFound();

    const author = config.content.authors.find((a) => a.id === id);
    if (!author) return notFound();

    const posts = config.content.posts.filter((p) => p.authorId === id);

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            <Header siteName={config.siteName} />

            <main className="pt-32 pb-32">
                <div className="max-w-6xl mx-auto px-6">
                    <header className="mb-20 border-b border-border pb-16">
                        <div className="flex flex-col md:flex-row gap-12 items-start">
                            <div className="relative w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden grayscale border-4 border-secondary">
                                <Image src={author.photo} alt={author.name} fill className="object-cover" />
                            </div>
                            <div className="flex-1 space-y-6">
                                <span className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground block">Board Member / {author.id}</span>
                                <h1 className="text-4xl md:text-6xl font-serif font-medium text-foreground tracking-tightest leading-tight">
                                    {author.name}
                                </h1>
                                <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl font-sans italic">
                                    "{author.bio}"
                                </p>
                                <div className="flex flex-wrap gap-3">
                                    {author.expertise.map(exp => (
                                        <span key={exp} className="px-3 py-1 bg-secondary text-[10px] font-black uppercase tracking-widest border border-border">
                                            {exp}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </header>

                    <section>
                        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-12 flex items-center gap-4">
                            <span>Investigative Archive by {author.name}</span>
                            <div className="h-px flex-1 bg-border"></div>
                        </h2>

                        <div className="space-y-16">
                            {posts.length > 0 ? (
                                posts.map(post => (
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
                                                <p className="text-base text-muted-foreground leading-relaxed line-clamp-3">
                                                    {post.excerpt}
                                                </p>
                                                <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest pt-2">
                                                    Published {new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </div>
                                            </div>

                                        </div>
                                    </article>
                                ))
                            ) : (
                                <div className="py-20 text-center border border-dashed border-border">
                                    <p className="text-muted-foreground italic">No articles published yet.</p>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </main>

            <Footer siteName={config.siteName} />
        </div>
    );
}
