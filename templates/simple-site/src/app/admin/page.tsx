import { isAuthenticated, logout, createPost, createCategory, deleteCategory, deletePost, updateDesign } from './actions';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
    if (!await isAuthenticated()) {
        redirect('/admin/login');
    }

    const host = headers().get('host') || '';
    const config = await getSiteContent(host);

    if (!config) return <div>Site not found</div>;

    const categories = config.content.categories;
    const posts = config.content.posts;

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            <Header siteName={config.siteName} />

            <main className="pt-32 pb-32">
                <div className="max-w-6xl mx-auto px-6">
                    <header className="mb-12 flex items-center justify-between border-b border-border pb-8">
                        <div>
                            <h1 className="text-4xl font-serif font-medium text-foreground tracking-tight">Yazıhane Paneli</h1>
                            <p className="text-sm text-muted-foreground mt-2 font-sans uppercase tracking-widest font-bold">Haber ve Tasarım Yönetimi</p>
                        </div>
                        <form action={logout}>
                            <button className="text-[10px] font-bold uppercase tracking-widest text-destructive hover:underline">
                                Oturumu Kapat
                            </button>
                        </form>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">

                        {/* Sol Taraf: İçerik ve Tasarım */}
                        <div className="lg:col-span-8 space-y-24">

                            {/* Tasarım Ayarları */}
                            <section className="space-y-8 p-10 bg-secondary/10 border border-border">
                                <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-foreground border-b border-border pb-4">Görsel Kimlik & Tasarım</h2>
                                <form action={updateDesign} className="space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Ana Renk (Primary)</label>
                                            <div className="flex gap-4 items-center">
                                                <input
                                                    type="color"
                                                    name="primaryColor"
                                                    defaultValue={config.brand.primaryColor || '#000000'}
                                                    className="w-12 h-12 bg-transparent border-none cursor-pointer"
                                                />
                                                <span className="text-xs font-mono text-muted-foreground uppercase">{config.brand.primaryColor}</span>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Logo URL</label>
                                            <input
                                                name="logoUrl"
                                                defaultValue={config.brand.logo}
                                                placeholder="https://..."
                                                className="w-full bg-background border border-border px-4 py-3 focus:outline-none focus:border-foreground transition-all text-sm"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Log Serifi (Serif Font)</label>
                                            <select
                                                name="fontSerif"
                                                defaultValue={config.typography?.fontSerif || 'Newsreader'}
                                                className="w-full bg-background border border-border px-4 py-3 focus:outline-none focus:border-foreground transition-all text-sm"
                                            >
                                                <option value="Newsreader">Newsreader (Klasik)</option>
                                                <option value="Playfair Display">Playfair Display (Zarif)</option>
                                                <option value="Lora">Lora (Modern-Klasik)</option>
                                                <option value="Georgia">Georgia (Sistem)</option>
                                            </select>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Düz Font (Sans Font)</label>
                                            <select
                                                name="fontPrimary"
                                                defaultValue={config.typography?.fontPrimary || 'Geist Sans'}
                                                className="w-full bg-background border border-border px-4 py-3 focus:outline-none focus:border-foreground transition-all text-sm"
                                            >
                                                <option value="Geist Sans">Geist Sans (Minimal)</option>
                                                <option value="Inter">Inter (Okunabilir)</option>
                                                <option value="Roboto">Roboto (Endüstriyel)</option>
                                                <option value="Arial">Arial (Sistem)</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Ana Başlık (Hero Title)</label>
                                            <input
                                                name="heroTitle"
                                                defaultValue={config.visual.heroTitle}
                                                className="w-full bg-background border border-border px-6 py-4 focus:outline-none focus:border-foreground transition-all text-sm font-serif"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Alt Başlık (Hero Subtitle)</label>
                                            <input
                                                name="heroSubtitle"
                                                defaultValue={config.visual.heroSubtitle}
                                                className="w-full bg-background border border-border px-6 py-4 focus:outline-none focus:border-foreground transition-all text-sm"
                                            />
                                        </div>
                                    </div>

                                    <button className="px-10 py-4 bg-foreground text-background font-black uppercase tracking-widest hover:opacity-90 transition-all text-xs">
                                        Tasarımı Güncelle
                                    </button>
                                </form>
                            </section>

                            {/* Yazı Ekleme Formu */}
                            <section className="space-y-8">
                                <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground border-b border-border pb-4">Yeni Yazı Hazırla</h2>
                                <form action={createPost} className="space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Başlık</label>
                                            <input
                                                name="title"
                                                required
                                                placeholder="Yazı başlığını giriniz..."
                                                className="w-full bg-secondary/20 border border-border px-6 py-4 focus:outline-none focus:border-foreground transition-all text-lg font-serif"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Kategori</label>
                                            <select
                                                name="category"
                                                required
                                                className="w-full bg-secondary/20 border border-border px-6 py-4 focus:outline-none focus:border-foreground transition-all text-sm font-bold uppercase tracking-widest appearance-none cursor-pointer"
                                            >
                                                {categories.map(cat => (
                                                    <option key={cat} value={cat}>{cat}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">İçerik (MDX)</label>
                                        <textarea
                                            name="content"
                                            required
                                            rows={8}
                                            placeholder="Yazı içeriğini markdown formatında giriniz..."
                                            className="w-full bg-secondary/20 border border-border px-6 py-4 focus:outline-none focus:border-foreground transition-all text-base font-mono leading-relaxed"
                                        ></textarea>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Görsel URL</label>
                                            <input
                                                name="imageUrl"
                                                placeholder="https://images.unsplash.com/..."
                                                className="w-full bg-secondary/20 border border-border px-6 py-4 focus:outline-none focus:border-foreground transition-all text-sm"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Görsel Boyutu</label>
                                            <select
                                                name="imageSize"
                                                required
                                                className="w-full bg-secondary/20 border border-border px-6 py-4 focus:outline-none focus:border-foreground transition-all text-sm font-bold uppercase tracking-widest appearance-none cursor-pointer"
                                            >
                                                <option value="narrow">Dar (Narrow)</option>
                                                <option value="wide" selected>Geniş (Wide)</option>
                                                <option value="full">Tam Ekran (Full)</option>
                                            </select>
                                        </div>
                                    </div>

                                    <button className="px-10 py-4 bg-foreground text-background font-black uppercase tracking-widest hover:opacity-90 transition-all text-xs">
                                        Yazıyı Yayınla
                                    </button>
                                </form>
                            </section>

                            {/* Mevcut Yazılar Listesi */}
                            <section className="space-y-8">
                                <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground border-b border-border pb-4">Yayınlanmış Yazılar</h2>
                                <div className="space-y-4">
                                    {posts.length > 0 ? (
                                        posts.map(post => (
                                            <div key={post.id} className="flex items-center justify-between p-6 bg-secondary/10 border border-border/50 group hover:border-foreground transition-all">
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{post.category} • {new Date(post.date).toLocaleDateString('tr-TR')}</p>
                                                    <h3 className="text-lg font-serif font-medium">{post.title}</h3>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <Link href={`/post/${post.slug}`} className="text-[10px] font-black uppercase tracking-widest text-foreground hover:underline">Görüntüle</Link>
                                                    <form action={async () => { "use server"; await deletePost(post.id); }}>
                                                        <button className="text-[10px] font-black uppercase tracking-widest text-destructive hover:underline">Sil</button>
                                                    </form>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm italic text-muted-foreground">Henüz yazı bulunmuyor.</p>
                                    )}
                                </div>
                            </section>
                        </div>

                        {/* Sağ Taraf: Kategori Yönetimi */}
                        <aside className="lg:col-span-4 space-y-12">

                            <section className="p-8 bg-secondary/20 border border-border space-y-8">
                                <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-foreground border-b border-border pb-4">Kategoriler</h2>

                                <form action={createCategory} className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Yeni Kategori Ekle</label>
                                        <div className="flex gap-2">
                                            <input
                                                name="name"
                                                required
                                                placeholder="Kategori adı..."
                                                className="flex-1 bg-background border border-border px-4 py-2 text-sm focus:outline-none focus:border-foreground transition-all"
                                            />
                                            <button className="px-4 py-2 bg-foreground text-background font-bold text-[10px] uppercase tracking-widest">Ekle</button>
                                        </div>
                                    </div>
                                </form>

                                <div className="space-y-2 pt-4">
                                    {categories.map(cat => (
                                        <div key={cat} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0 group">
                                            <span className="text-sm font-medium">{cat}</span>
                                            <form action={async () => { "use server"; await deleteCategory(cat); }}>
                                                <button className="text-[9px] font-black uppercase tracking-widest text-destructive opacity-0 group-hover:opacity-100 transition-opacity">Sil</button>
                                            </form>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </aside>

                    </div>
                </div>
            </main>

            <Footer siteName={config.siteName} />
        </div>
    );
}
