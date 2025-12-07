'use client';

import { DemoDataService, demoContacts } from '@/lib/demoData';
import { FolderKanban, Award, Mail, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
    const projects = DemoDataService.getProjects();
    const skills = DemoDataService.getSkills();
    const contacts = demoContacts;

    const stats = [
        {
            name: 'Total Projects',
            value: projects.length,
            icon: FolderKanban,
            color: 'bg-blue-500',
        },
        {
            name: 'Skills',
            value: skills.length,
            icon: Award,
            color: 'bg-green-500',
        },
        {
            name: 'Messages',
            value: contacts.length,
            icon: Mail,
            color: 'bg-purple-500',
        },
        {
            name: 'Profile Views',
            value: '1,234',
            icon: TrendingUp,
            color: 'bg-orange-500',
        },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="mt-2 text-gray-600">
                    Welcome to your portfolio admin panel (Demo Mode)
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div
                        key={stat.name}
                        className="bg-white rounded-lg shadow-sm p-6 border border-gray-200"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                                <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
                            </div>
                            <div className={`${stat.color} p-3 rounded-lg`}>
                                <stat.icon className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Projects */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Projects</h2>
                </div>
                <div className="p-6">
                    <div className="space-y-4">
                        {projects.slice(0, 3).map((project) => (
                            <div
                                key={project.id}
                                className="flex items-center gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <img
                                    src={project.image}
                                    alt={project.title}
                                    className="w-16 h-16 rounded-lg object-cover"
                                />
                                <div className="flex-1">
                                    <h3 className="font-medium text-gray-900">{project.title}</h3>
                                    <p className="text-sm text-gray-500">{project.category}</p>
                                </div>
                                <div className="flex gap-1">
                                    {project.technologies.slice(0, 2).map((tech) => (
                                        <span
                                            key={tech}
                                            className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Messages */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Messages</h2>
                </div>
                <div className="p-6">
                    <div className="space-y-4">
                        {contacts.map((contact, index) => (
                            <div
                                key={index}
                                className="p-4 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div>
                                        <p className="font-medium text-gray-900">{contact.name}</p>
                                        <p className="text-sm text-gray-500">{contact.email}</p>
                                    </div>
                                    <span className="text-xs text-gray-400">
                                        {new Date(contact.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600">{contact.message}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
