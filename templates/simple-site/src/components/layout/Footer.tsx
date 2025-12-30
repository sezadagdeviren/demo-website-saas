import Link from 'next/link';

export default function Footer({ siteName }: { siteName: string }) {
    return (
        <footer className="bg-secondary/30 py-24 border-t border-border mt-20">
            <div className="max-w-6xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-16 mb-20">
                    <div className="md:col-span-4 space-y-6">
                        <Link href="/" className="inline-flex items-center gap-2 group">
                            <span className="text-xl font-serif font-medium text-foreground tracking-tight">{siteName}</span>
                        </Link>
                        <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                            An independent editorial archive dedicated to investigative research, strategic analysis, and technical intelligence.
                        </p>
                    </div>

                    <div className="md:col-span-2">
                        <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground mb-8">Kütüphane</h4>
                        <ul className="space-y-4">
                            <li><Link href="/" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">Ana Sayfa</Link></li>
                            <li><Link href="/reports" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">Özel Raporlar</Link></li>
                            <li><Link href="/tags" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">Kategoriler</Link></li>
                        </ul>
                    </div>

                    <div className="md:col-span-2">
                        <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground mb-8">Kurumsal</h4>
                        <ul className="space-y-4">
                            <li><Link href="/about" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">Hakkımızda</Link></li>
                            <li><Link href="/contact" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">İletişim</Link></li>
                            <li><Link href="#" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">Etik İlkeler</Link></li>
                        </ul>
                    </div>

                    <div className="md:col-span-4 space-y-8">
                        <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground">Join the collective</h4>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                            Subscribe to receive high-sensitivity briefings and research updates directly in your inbox.
                        </p>
                        <form className="flex gap-2">
                            <input
                                type="email"
                                placeholder="Institutional email"
                                className="flex-1 bg-background border border-border px-4 py-3 text-xs focus:outline-none focus:border-foreground transition-all"
                            />
                            <button className="px-6 py-3 bg-foreground text-background font-black text-[10px] uppercase tracking-widest hover:opacity-90 transition-all">
                                Join
                            </button>
                        </form>
                    </div>
                </div>

                <div className="pt-10 border-t border-border/50 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        © {new Date().getFullYear()} {siteName}. Founded for clarity.
                    </p>
                    <div className="flex gap-8">
                        <Link href="#" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:text-foreground">Privacy</Link>
                        <Link href="#" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:text-foreground">Terms</Link>
                        <Link href="#" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:text-foreground">Ethics</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
