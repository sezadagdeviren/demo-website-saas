import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
    const host = headers().get('host') || '';
    const config = await getSiteContent(host);

    if (!config) return notFound();

    // Filter for reports (Analysis and Case Studies)
    const reports = config.content.posts.filter((p) =>
        p.type === 'Analysis' || p.type === 'Case Study'
    );

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            <Header siteName={config.siteName} />

            <main className="pt-32 pb-32">
                <div className="max-w-6xl mx-auto px-6">
                    <header className="mb-20 space-y-8 border-b border-border pb-16">
                        <h1 className="text-4xl md:text-7xl font-serif font-medium text-foreground tracking-tightest leading-tight">
                            Investigative Reports & Analysis.
                        </h1>
                        <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl font-sans">
                            Deep-dive research into industry trends, technical architectures, and strategic shifts.
                            Our reports are designed for clarity and authority.
                        </p>
                    </header>

                    <section className="space-y-24">
                        {reports.length > 0 ? (
                            reports.map(post => {
                                const author = config.content.authors.find(a => a.id === post.authorId);
                                return (
                                    <article key={post.id} className="group transition-all">
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">

                                            <div className="md:col-span-5">
                                                <Link href={`/post/${post.slug}`} className="block relative aspect-[4/3] overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700">
                                                    <Image
                                                        src={post.image}
                                                        alt={post.title}
                                                        fill
                                                        className="object-cover transition-transform duration-1000 group-hover:scale-110"
                                                    />
                                                    <div className="absolute inset-0 bg-foreground/5 mix-blend-multiply group-hover:opacity-0 transition-opacity"></div>
                                                </Link>
                                            </div>

                                            <div className="md:col-span-7 space-y-6 pt-4">
                                                <div className="flex items-center gap-6">
                                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] px-3 py-1 bg-secondary border border-border">
                                                        {post.type}
                                                    </span>
                                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
                                                        {post.readTime} depth
                                                    </span>
                                                </div>

                                                <Link href={`/post/${post.slug}`} className="block">
                                                    <h2 className="text-3xl md:text-5xl font-serif font-medium text-foreground tracking-tightest leading-[1.1] group-hover:text-primary transition-colors">
                                                        {post.title}
                                                    </h2>
                                                </Link>

                                                <p className="text-lg text-muted-foreground leading-relaxed">
                                                    {post.excerpt}
                                                </p>

                                                <div className="flex items-center gap-4 pt-4">
                                                    <div className="relative w-10 h-10 rounded-full overflow-hidden grayscale opacity-70 border border-border">
                                                        <Image src={author?.photo || ''} alt={author?.name || ''} fill className="object-cover" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-bold text-foreground leading-none">{author?.name}</p>
                                                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest leading-none">
                                                            Published {new Date(post.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                        </div>
                                    </article>
                                );
                            })
                        ) : (
                            <div className="py-20 text-center border border-dashed border-border">
                                <p className="text-muted-foreground italic">Currently compiling new investigative reports. Please check back soon.</p>
                            </div>
                        )}
                    </section>
                </div>
            </main>

            <Footer siteName={config.siteName} />
        </div>
    );
}
