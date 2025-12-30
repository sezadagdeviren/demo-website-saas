import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';
import Image from 'next/image';
import { notFound } from 'next/navigation';

export const dynamic = "force-dynamic";

export default async function AboutPage() {
    const host = headers().get('host') || '';
    const config = await getSiteContent(host);

    if (!config) return notFound();

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            <Header siteName={config.siteName} />

            <main className="pt-32 pb-32">
                <div className="container-narrow">
                    <header className="mb-20 space-y-8 border-b border-border pb-16">
                        <h1 className="text-4xl md:text-7xl font-serif font-medium text-foreground tracking-tightest leading-tight">
                            About our mission & the team.
                        </h1>
                        <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl font-sans">
                            {config.siteName} is an independent editorial platform dedicated to providing deep dives into technology, culture, and business strategy.
                        </p>
                    </header>

                    <section className="prose prose-lg prose-gray dark:prose-invert max-w-none">
                        <p>
                            Founded with the vision of creating a central hub for high-quality, research-based content, {config.siteName}
                            aims to cut through the noise of the modern digital landscape. We believe in long-form journalism,
                            rigorous analysis, and the power of well-crafted stories.
                        </p>

                        <div className="my-16 relative aspect-video bg-muted rounded-sm overflow-hidden border border-border">
                            <Image
                                src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200"
                                alt="Our Office"
                                fill
                                className="object-cover grayscale hover:grayscale-0 transition-all duration-1000"
                            />
                        </div>

                        <h2>Our Editorial Values</h2>
                        <ul>
                            <li><strong>Integrity:</strong> We prioritize factual accuracy and honest reporting above all else.</li>
                            <li><strong>Depth:</strong> We go beyond the headlines to explore the 'why' and 'how' behind every story.</li>
                            <li><strong>Clarity:</strong> We strive to present complex ideas in an understandable and engaging manner.</li>
                            <li><strong>Independence:</strong> Our content is free from external influence, ensuring a truly unbiased perspective.</li>
                        </ul>

                        <h2>Connect with us</h2>
                        <p>
                            We are always looking for new perspectives and investigative leads. If you have a story to tell or
                            want to join our contributing team, feel free to reach out to our editorial board.
                        </p>
                    </section>

                    {/* Team Section */}
                    <section className="mt-32 pt-16 border-t border-border">
                        <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground mb-12">The Editorial Team</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                            {config.content.authors.map(author => (
                                <div key={author.id} className="group space-y-4">
                                    <div className="relative w-20 h-20 rounded-full overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-500 border border-border">
                                        <Image src={author.photo} alt={author.name} fill className="object-cover" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-xl font-serif font-bold group-hover:text-primary transition-colors">{author.name}</h3>
                                        <p className="text-sm text-muted-foreground leading-relaxed italic">{author.bio}</p>
                                        <div className="flex gap-2">
                                            {author.expertise.map(exp => (
                                                <span key={exp} className="text-[9px] font-bold uppercase tracking-widest text-primary bg-secondary px-2 py-0.5 border border-border/50">
                                                    {exp}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </main>

            <Footer siteName={config.siteName} />
        </div>
    );
}
