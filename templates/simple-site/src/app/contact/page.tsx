import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { submitContactForm } from '../actions';

export const dynamic = "force-dynamic";

export default async function ContactPage() {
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
                            Contact our board.
                        </h1>
                        <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl font-sans">
                            Have a lead, a story suggestion, or a question about our research? Reach out to our editors.
                        </p>
                    </header>

                    <section className="grid grid-cols-1 md:grid-cols-12 gap-16">
                        <div className="md:col-span-7">
                            <form action={submitContactForm} className="space-y-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mr-4">Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        placeholder="Enter your name"
                                        className="w-full bg-secondary/50 border-b border-border py-4 focus:outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/30 text-lg font-serif"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mr-4">Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        placeholder="email@example.com"
                                        className="w-full bg-secondary/50 border-b border-border py-4 focus:outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/30 text-lg font-serif"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mr-4">Message / Inquiry</label>
                                    <textarea
                                        name="message"
                                        rows={6}
                                        required
                                        placeholder="What is on your mind?"
                                        className="w-full bg-secondary/50 border-b border-border py-4 focus:outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/30 text-lg font-serif resize-none"
                                    ></textarea>
                                </div>
                                <button className="px-12 py-5 bg-foreground text-background font-black uppercase tracking-widest hover:opacity-90 transition-all text-sm">
                                    Send Message
                                </button>
                            </form>
                        </div>

                        <aside className="md:col-span-5 space-y-12">
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Editorial Office</h3>
                                <p className="text-base text-foreground leading-relaxed">
                                    Digital Cross Marketing<br />
                                    Department of Investigations<br />
                                    Istanbul, TR
                                </p>
                            </div>
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Direct Communication</h3>
                                <p className="text-base text-foreground leading-relaxed">
                                    General: info@digitalcrossmarketing.com<br />
                                    Tips: tips@digitalcrossmarketing.com
                                </p>
                            </div>
                            <div className="p-6 bg-secondary/30 border border-border/50">
                                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground mb-4 italic italic">Encrypted Submission</h3>
                                <p className="text-[11px] text-muted-foreground leading-relaxed">
                                    For high-sensitivity leaks, we recommend using a secure VPN and reaching out via our Signal or PGP keys (available upon request).
                                </p>
                            </div>
                        </aside>
                    </section>
                </div>
            </main>

            <Footer siteName={config.siteName} />
        </div>
    );
}
