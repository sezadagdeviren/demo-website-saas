"use server";

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';

const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = '123456';
const SESSION_COOKIE = 'blog_admin_session';

export async function login(formData: FormData): Promise<void> {
    const username = formData.get('username');
    const password = formData.get('password');

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        cookies().set(SESSION_COOKIE, 'authenticated', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24, // 1 day
        });
        return;
    }

    throw new Error('Geçersiz kullanıcı adı veya şifre');
}

export async function logout(): Promise<void> {
    cookies().delete(SESSION_COOKIE);
    redirect('/admin/login');
}

export async function isAuthenticated(): Promise<boolean> {
    const session = cookies().get(SESSION_COOKIE);
    return session?.value === 'authenticated';
}

export async function createPost(formData: FormData): Promise<void> {
    if (!await isAuthenticated()) throw new Error('Unauthorized');

    const host = headers().get('host') || '';
    const slug_site = host.split('.')[0];

    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const content = formData.get('content') as string;
    const imageUrl = formData.get('imageUrl') as string;
    const imageSize = formData.get('imageSize') as string; // narrow, wide, full
    const excerpt = formData.get('excerpt') as string;

    const site = await prisma.site.findFirst({
        where: {
            OR: [
                { slug: slug_site },
                { domains: { some: { domain: host } } }
            ]
        },
        include: { configuration: true }
    });

    if (!site || !site.configuration) throw new Error('Site not found');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config = site.configuration as any;
    const contentData = config.contentData || {};
    const posts = contentData.posts || [];
    const authors = contentData.authors || [];

    const newPost = {
        id: Math.random().toString(36).slice(2, 11),
        slug: title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
        title,
        excerpt: excerpt || content.substring(0, 150) + '...',
        content,
        authorId: authors[0]?.id || 'admin',
        date: new Date().toISOString(),
        category,
        tags: [category],
        image: imageUrl || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=800',
        readTime: '5 min',
        type: 'Analysis',
        metadata: {
            imageSize
        }
    };

    const updatedContentData = {
        ...contentData,
        posts: [newPost, ...posts]
    };

    await prisma.siteConfiguration.update({
        where: { id: site.configuration.id },
        data: {
            contentData: updatedContentData
        }
    });

    revalidatePath('/');
    revalidatePath('/admin');
    redirect(`/post/${newPost.slug}`);
}

export async function createCategory(formData: FormData): Promise<void> {
    if (!await isAuthenticated()) throw new Error('Unauthorized');

    const host = headers().get('host') || '';
    const slug_site = host.split('.')[0];
    const categoryName = formData.get('name') as string;

    if (!categoryName) throw new Error('Kategori adı gerekli');

    const site = await prisma.site.findFirst({
        where: {
            OR: [
                { slug: slug_site },
                { domains: { some: { domain: host } } }
            ]
        },
        include: { configuration: true }
    });

    if (!site || !site.configuration) throw new Error('Site not found');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config = site.configuration as any;
    const contentData = config.contentData || {};
    const categories = contentData.categories || [];

    if (categories.includes(categoryName)) throw new Error('Bu kategori zaten mevcut');

    const updatedContentData = {
        ...contentData,
        categories: [...categories, categoryName]
    };

    await prisma.siteConfiguration.update({
        where: { id: site.configuration.id },
        data: {
            contentData: updatedContentData
        }
    });

    revalidatePath('/admin');
    revalidatePath('/');
}

export async function deleteCategory(categoryName: string): Promise<void> {
    if (!await isAuthenticated()) throw new Error('Unauthorized');

    const host = headers().get('host') || '';
    const slug_site = host.split('.')[0];

    const site = await prisma.site.findFirst({
        where: {
            OR: [
                { slug: slug_site },
                { domains: { some: { domain: host } } }
            ]
        },
        include: { configuration: true }
    });

    if (!site || !site.configuration) throw new Error('Site not found');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config = site.configuration as any;
    const contentData = config.contentData || {};
    const categories = contentData.categories || [];

    const updatedContentData = {
        ...contentData,
        categories: categories.filter((c: string) => c !== categoryName)
    };

    await prisma.siteConfiguration.update({
        where: { id: site.configuration.id },
        data: {
            contentData: updatedContentData
        }
    });

    revalidatePath('/admin');
    revalidatePath('/');
}

export async function deletePost(postId: string): Promise<void> {
    if (!await isAuthenticated()) throw new Error('Unauthorized');

    const host = headers().get('host') || '';
    const slug_site = host.split('.')[0];

    const site = await prisma.site.findFirst({
        where: {
            OR: [
                { slug: slug_site },
                { domains: { some: { domain: host } } }
            ]
        },
        include: { configuration: true }
    });

    if (!site || !site.configuration) throw new Error('Site not found');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config = site.configuration as any;
    const contentData = config.contentData || {};
    const posts = contentData.posts || [];

    const updatedContentData = {
        ...contentData,
        posts: posts.filter((p: any) => p.id !== postId)
    };

    await prisma.siteConfiguration.update({
        where: { id: site.configuration.id },
        data: {
            contentData: updatedContentData
        }
    });

    revalidatePath('/admin');
    revalidatePath('/');
}

export async function updateDesign(formData: FormData): Promise<void> {
    if (!await isAuthenticated()) throw new Error('Unauthorized');

    const host = headers().get('host') || '';
    const slug_site = host.split('.')[0];

    const primaryColor = formData.get('primaryColor') as string;
    const heroTitle = formData.get('heroTitle') as string;
    const heroSubtitle = formData.get('heroSubtitle') as string;
    const logoUrl = formData.get('logoUrl') as string;
    const fontPrimary = formData.get('fontPrimary') as string;
    const fontSerif = formData.get('fontSerif') as string;

    const site = await prisma.site.findFirst({
        where: {
            OR: [
                { slug: slug_site },
                { domains: { some: { domain: host } } }
            ]
        },
        include: { configuration: true }
    });

    if (!site || !site.configuration) throw new Error('Site not found');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config = site.configuration as any;

    await prisma.siteConfiguration.update({
        where: { id: site.configuration.id },
        data: {
            primaryColor: primaryColor || '#000000',
            logoUrl: logoUrl || '',
            visualContent: {
                ...(config.visualContent || {}),
                heroTitle,
                heroSubtitle
            },
            typography: {
                ...(config.typography || {}),
                fontPrimary: fontPrimary || 'Inter',
                fontSerif: fontSerif || 'Newsreader'
            }
        }
    });

    revalidatePath('/');
    revalidatePath('/admin');
}
