import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = "force-dynamic";

export default async function TagsPage() {
    const host = headers().get('host') || '';
    const config = await getSiteContent(host);

    if (!config) return notFound();

    // Collect all tags and their counts
    const tagCounts: { [key: string]: number } = {};
    config.content.posts.forEach(post => {
        post.tags.forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
    });

    const sortedTags = Object.keys(tagCounts).sort((a, b) => tagCounts[b] - tagCounts[a]);

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            <Header siteName={config.siteName} />

            <main className="pt-32 pb-32">
                <div className="container-narrow">
                    <header className="mb-20 space-y-8 border-b border-border pb-16">
                        <h1 className="text-4xl md:text-7xl font-serif font-medium text-foreground tracking-tightest leading-tight">
                            Topics Index.
                        </h1>
                        <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl font-sans">
                            A comprehensive classification of our investigative reports, analysis, and research papers organized by keyword.
                        </p>
                    </header>

                    <section>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {sortedTags.map(tag => (
                                <Link
                                    key={tag}
                                    href={`/tags/${tag.toLowerCase().replace(/\s+/g, '-')}`}
                                    className="group p-8 border border-border bg-secondary/20 hover:bg-background hover:border-foreground transition-all duration-300 flex flex-col justify-between aspect-square"
                                >
                                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground group-hover:text-primary transition-colors">
                                        Keyword
                                    </span>
                                    <div>
                                        <h2 className="text-2xl font-serif font-bold mb-2 group-hover:underline underline-offset-8">
                                            {tag}
                                        </h2>
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                                            {tagCounts[tag]} {tagCounts[tag] === 1 ? 'Article' : 'Articles'}
                                        </p>
                                    </div>
                                    <span className="text-sm font-black group-hover:translate-x-2 transition-transform duration-300">→</span>
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>
            </main>

            <Footer siteName={config.siteName} />
        </div>
    );
}
