import { ImageResponse } from 'next/og';
import { getSiteContent } from '@/lib/content';
import { headers } from 'next/headers';

export const alt = 'Blog Post';
export const size = {
    width: 1200,
    height: 630,
};

export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
    const host = headers().get('host') || '';
    const config = await getSiteContent(host);
    const { slug } = await params;
    const post = config?.content.posts.find((p) => p.slug === slug);

    if (!post) {
        return new ImageResponse(
            (
                <div style={{ fontSize: 48, background: 'black', color: 'white', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    Post Not Found
                </div>
            ),
            { ...size }
        );
    }

    return new ImageResponse(
        (
            <div
                style={{
                    height: '100%',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    backgroundColor: '#fff',
                    backgroundImage: 'radial-gradient(circle at 25px 25px, lightgray 2%, transparent 0%), radial-gradient(circle at 75px 75px, lightgray 2%, transparent 0%)',
                    backgroundSize: '100px 100px',
                    padding: '80px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '40px' }}>
                    <div style={{ width: '40px', height: '40px', background: 'black', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                        {config?.siteName.charAt(0) || 'B'}
                    </div>
                    <span style={{ marginLeft: '16px', fontSize: '24px', fontWeight: '900', letterSpacing: '-0.05em' }}>
                        {(config?.siteName || 'Blog').toUpperCase()}
                    </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#666', marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        {post.category}
                    </span>
                    <h1 style={{ fontSize: '84px', fontWeight: '900', color: '#000', margin: 0, lineHeight: 1.1, letterSpacing: '-0.05em', marginBottom: '40px' }}>
                        {post.title}
                    </h1>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', marginTop: 'auto' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#000' }}>
                            {config?.content.authors.find(a => a.id === post.authorId)?.name || 'Editor'}
                        </span>
                        <span style={{ fontSize: '18px', color: '#666' }}>{post.readTime} reading time</span>
                    </div>
                </div>
            </div>
        ),
        {
            ...size,
        }
    );
}
