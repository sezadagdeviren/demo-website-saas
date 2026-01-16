import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { getSiteContent } from '@/lib/content';
import { generateBlogPostMetadata, generateArticleSchema, generateBreadcrumbSchema } from '@/utils/seo';
import ArticleHeader from '@/components/blog/ArticleHeader';
import TableOfContents from '@/components/blog/TableOfContents';
import Breadcrumbs from '@/components/layout/Breadcrumbs';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import MDXContent from '@/components/blog/MDXContent';
import ReadingProgressBar from '@/components/blog/ReadingProgressBar';

interface Props {
    params: { slug: string };
}

export const dynamic = 'force-dynamic';

export async function generateMetadata(
    { params }: Props
): Promise<Metadata> {
    const host = headers().get('host') || '';
    const config = await getSiteContent(host);
    const { slug } = params;

    const post = config?.content.posts.find(p => p.slug === slug);
    if (!post || !config) return {};

    return generateBlogPostMetadata(post, config);
}

export default async function BlogPostPage({ params }: Props) {
    const host = headers().get('host') || '';
    const config = await getSiteContent(host);
    const { slug } = params;

    if (!config) return notFound();

    const post = config.content.posts.find(p => p.slug === slug);
    if (!post) return notFound();

    const author = config.content.authors.find(a => a.id === post.authorId) || config.content.authors[0] || {
        id: 'admin',
        name: 'Editorial Team',
        photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
        bio: 'Shared research and analysis from our professional editorial archive.',
        social: {},
        expertise: ['Editorial', 'Analysis']
    };

    const breadcrumbs = [
        { name: post.category, item: `/category/${post.category.toLowerCase()}` },
        { name: post.title, item: `/post/${post.slug}` }
    ];

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            <ReadingProgressBar />
            <Header siteName={config.siteName} />

            <main className="pt-32 pb-32">
                <div className="container-narrow">
                    <div className="mb-12">
                        <Breadcrumbs items={breadcrumbs} />
                    </div>

                    <ArticleHeader
                        title={post.title}
                        category={post.category}
                        date={post.date}
                        readTime={post.readTime}
                        authorName={author.name}
                    />

                    {/* Supportive Image - Not the star */}
                    <div className="my-16">
                        <div className="relative h-[300px] md:h-[500px] rounded-sm overflow-hidden bg-muted">
                            <Image
                                src={post.image}
                                alt={post.title}
                                fill
                                priority
                                className="object-cover"
                            />
                        </div>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-4 block">Archive Vol. 24 / Featured Photography</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mt-16">
                        {/* Tablet/Desktop Side Nav */}
                        <aside className="hidden lg:block lg:col-span-3 sticky top-32">
                            <TableOfContents />
                        </aside>

                        {/* Main Reading Canvas */}
                        <div className="lg:col-span-9 max-w-none">
                            <article className="prose prose-lg prose-gray dark:prose-invert">
                                <MDXContent source={post.content} />
                            </article>

                            {/* Author Inline - Professional */}
                            <div className="mt-24 pt-12 border-t border-border">
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">About the Author</p>
                                <div className="flex items-center gap-4">
                                    <div className="relative w-12 h-12 rounded-full overflow-hidden bg-muted">
                                        <Image src={author.photo} alt={author.name} fill className="object-cover" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-foreground">{author.name}</p>
                                        <p className="text-sm text-muted-foreground">{author.bio}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer siteName={config.siteName} />
        </div>
    );
}
