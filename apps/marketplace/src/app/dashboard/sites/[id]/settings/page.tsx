'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save, Trash2, Loader2, Globe } from 'lucide-react';
import Link from 'next/link';

interface Site {
    id: string;
    name: string;
    slug: string;
    environment: string;
    template: {
        id: string;
        name: string;
        type: string;
    };
}

interface SiteSettingsProps {
    params: {
        id: string;
    };
}

export default function SiteSettings({ params }: SiteSettingsProps) {
    const router = useRouter();
    const [site, setSite] = useState<Site | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
    });
    const [error, setError] = useState('');

    const fetchSite = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.sites.getById(params.id);

            if (response.data.status === 'success') {
                const siteData = response.data.data;
                setSite(siteData);
                setFormData({
                    name: siteData.name,
                    slug: siteData.slug,
                });
            }
        } catch (error) {
            console.error('Error fetching site:', error);
            router.push('/dashboard');
        } finally {
            setLoading(false);
        }
    }, [params.id, router]);

    useEffect(() => {
        fetchSite();
    }, [fetchSite]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const response = await api.sites.update(params.id, formData);

            if (response.data.status === 'success') {
                // Update local state
                setSite(response.data.data);
                // Redirect back to dashboard
                router.push('/dashboard');
                router.refresh();
            } else {
                setError(response.data.message || 'Failed to update site');
            }
        } catch (err: any) {
            console.error('Error updating site:', err);

            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else if (err.response?.data?.errors) {
                const firstError = err.response.data.errors[0];
                setError(firstError.message || 'Invalid input');
            } else {
                setError('Failed to update site');
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm(`Are you sure you want to delete "${site?.name}"? This action cannot be undone.`)) {
            return;
        }

        try {
            await api.sites.delete(params.id);
            router.push('/dashboard');
            router.refresh();
        } catch (error) {
            console.error('Error deleting site:', error);
            alert('Failed to delete site');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-indigo-600" />
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    if (!site) {
        return null;
    }

    const mainDomain = process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'digitalcrossmarketing.com';
    const siteUrl = `http://${formData.slug}.${mainDomain}`;

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center text-sm text-indigo-600 hover:text-indigo-500 mb-4"
                    >
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900">Site Settings</h1>
                    <p className="mt-2 text-gray-600">
                        Manage settings for <strong>{site.name}</strong>
                    </p>
                </div>

                <div className="space-y-6">
                    {/* General Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle>General Settings</CardTitle>
                            <CardDescription>
                                Update your site name and URL slug
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md text-sm">
                                        {error}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="name">
                                        Site Name <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="My Awesome Site"
                                        required
                                        minLength={3}
                                        maxLength={50}
                                    />
                                    <p className="text-sm text-gray-500">
                                        The display name of your site
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="slug">
                                        URL Slug <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            id="slug"
                                            value={formData.slug}
                                            onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase() })}
                                            placeholder="my-site"
                                            required
                                            pattern="[a-z0-9-]+"
                                            minLength={3}
                                            maxLength={30}
                                        />
                                        <span className="text-sm text-gray-500 whitespace-nowrap">
                                            .{process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'digitalcrossmarketing.com'}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500">
                                        Only lowercase letters, numbers, and hyphens allowed
                                    </p>
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <div className="flex items-start gap-3">
                                        <Globe className="h-5 w-5 text-blue-600 mt-0.5" />
                                        <div>
                                            <p className="text-sm font-medium text-blue-900">Your site URL:</p>
                                            <a
                                                href={siteUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-sm text-blue-700 hover:underline font-mono"
                                            >
                                                {siteUrl}
                                            </a>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <Button
                                        type="submit"
                                        disabled={saving}
                                        className="flex items-center gap-2"
                                    >
                                        {saving ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="h-4 w-4" />
                                                Save Changes
                                            </>
                                        )}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => router.push('/dashboard')}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Template Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Template Information</CardTitle>
                            <CardDescription>
                                Details about the template used for this site
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <dl className="space-y-3">
                                <div className="flex justify-between">
                                    <dt className="text-sm font-medium text-gray-500">Template</dt>
                                    <dd className="text-sm text-gray-900">{site.template.name}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-sm font-medium text-gray-500">Type</dt>
                                    <dd className="text-sm text-gray-900">{site.template.type}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-sm font-medium text-gray-500">Environment</dt>
                                    <dd>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${site.environment === 'PRODUCTION'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {site.environment}
                                        </span>
                                    </dd>
                                </div>
                            </dl>
                        </CardContent>
                    </Card>

                    {/* Danger Zone */}
                    <Card className="border-red-200">
                        <CardHeader>
                            <CardTitle className="text-red-600">Danger Zone</CardTitle>
                            <CardDescription>
                                Irreversible and destructive actions
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-900">Delete this site</h3>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Once deleted, it will be gone forever. Please be certain.
                                    </p>
                                </div>
                                <Button
                                    variant="destructive"
                                    onClick={handleDelete}
                                    className="flex items-center gap-2"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Delete Site
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
