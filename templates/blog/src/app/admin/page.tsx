'use client';

import { DemoBlogDataService, demoBlogSettings } from '@/lib/demoData';
import { FileText, Eye, MessageSquare, FolderOpen, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
    const posts = DemoBlogDataService.getPosts();
    const categories = DemoBlogDataService.getCategories();
    const comments = DemoBlogDataService.getComments();

    const publishedPosts = posts.filter(p => p.status === 'published');
    const draftPosts = posts.filter(p => p.status === 'draft');
    const pendingComments = comments.filter(c => c.status === 'pending');
    const totalViews = posts.reduce((sum, post) => sum + post.views, 0);

    const stats = [
        {
            name: 'Published Posts',
            value: publishedPosts.length,
            icon: FileText,
            color: 'bg-purple-500',
            subtext: `${draftPosts.length} drafts`,
        },
        {
            name: 'Total Views',
            value: totalViews.toLocaleString(),
            icon: Eye,
            color: 'bg-blue-500',
            subtext: 'All time',
        },
        {
            name: 'Comments',
            value: comments.length,
            icon: MessageSquare,
            color: 'bg-green-500',
            subtext: `${pendingComments.length} pending`,
        },
        {
            name: 'Categories',
            value: categories.length,
            icon: FolderOpen,
            color: 'bg-orange-500',
            subtext: 'Active',
        },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Blog Dashboard</h1>
                <p className="mt-2 text-gray-600">
                    Welcome back to {demoBlogSettings.blogName} (Demo Mode)
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div
                        key={stat.name}
                        className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className={`${stat.color} p-3 rounded-lg`}>
                                <stat.icon className="h-6 w-6 text-white" />
                            </div>
                            <TrendingUp className="h-4 w-4 text-green-500" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                            <p className="mt-1 text-3xl font-bold text-gray-900">{stat.value}</p>
                            <p className="mt-1 text-xs text-gray-500">{stat.subtext}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Posts */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-900">Recent Posts</h2>
                        <a href="/admin/posts" className="text-sm text-purple-600 hover:text-purple-700">
                            View all →
                        </a>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4">
                            {posts.slice(0, 5).map((post) => (
                                <div
                                    key={post.id}
                                    className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <img
                                        src={post.coverImage}
                                        alt={post.title}
                                        className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="font-medium text-gray-900 truncate">
                                                {post.title}
                                            </h3>
                                            <span
                                                className={`px-2 py-1 text-xs rounded flex-shrink-0 ${post.status === 'published'
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-yellow-100 text-yellow-700'
                                                    }`}
                                            >
                                                {post.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                            <span>{post.category}</span>
                                            <span>•</span>
                                            <span className="flex items-center gap-1">
                                                <Eye className="h-3 w-3" />
                                                {post.views}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Recent Comments */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-900">Recent Comments</h2>
                        <a href="/admin/comments" className="text-sm text-purple-600 hover:text-purple-700">
                            View all →
                        </a>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4">
                            {comments.map((comment) => {
                                const post = posts.find(p => p.id === comment.postId);
                                return (
                                    <div
                                        key={comment.id}
                                        className="p-4 rounded-lg border border-gray-200 hover:border-purple-300 transition-colors"
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900">{comment.author}</p>
                                                <p className="text-xs text-gray-500">on "{post?.title}"</p>
                                            </div>
                                            <span
                                                className={`px-2 py-1 text-xs rounded ${comment.status === 'approved'
                                                        ? 'bg-green-100 text-green-700'
                                                        : comment.status === 'pending'
                                                            ? 'bg-yellow-100 text-yellow-700'
                                                            : 'bg-red-100 text-red-700'
                                                    }`}
                                            >
                                                {comment.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 line-clamp-2">{comment.content}</p>
                                        <p className="mt-2 text-xs text-gray-400">
                                            {new Date(comment.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Popular Categories */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Popular Categories</h2>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {categories.map((category) => (
                            <div
                                key={category.id}
                                className="p-4 rounded-lg border-2 border-gray-200 hover:border-purple-400 transition-colors text-center"
                            >
                                <p className="font-semibold text-gray-900">{category.name}</p>
                                <p className="text-2xl font-bold text-purple-600 mt-2">
                                    {category.postCount}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">posts</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
