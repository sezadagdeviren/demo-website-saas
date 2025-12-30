import Link from 'next/link';
import ThemeToggle from './ThemeToggle';

export default function Header({ siteName }: { siteName: string; logo?: string }) {
    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
            <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 group">
                    <span className="text-xl md:text-2xl font-serif font-medium tracking-tight text-foreground">{siteName}</span>
                </Link>

                <nav className="hidden lg:flex items-center gap-10">
                    <Link href="/" className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-all">Ana Sayfa</Link>
                    <Link href="/tags" className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-all">Kategoriler</Link>
                    <Link href="/about" className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-all">Hakkımızda</Link>
                    <Link href="/contact" className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-all">İletişim</Link>
                </nav>

                <div className="flex items-center gap-8">
                    <Link href="/search" className="text-muted-foreground hover:text-foreground transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </Link>
                    <ThemeToggle />
                    <button className="hidden sm:block text-[10px] font-black uppercase tracking-[0.2em] bg-foreground text-background px-6 py-2.5 hover:opacity-90 transition-all">
                        Join Platform
                    </button>
                </div>
            </div>
        </header>
    );
}
