'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { useCustomization } from '@/contexts/CustomizationContext';
import { useState } from 'react';

const ModularProjects = () => {
    const { customization, portfolioData } = useCustomization();
    const [filter, setFilter] = useState('All');

    const projects = portfolioData.projects;
    const primaryColor = customization?.brandSettings?.primaryColor || '#3b82f6';
    const secondaryColor = customization?.brandSettings?.secondaryColor || '#8b5cf6';

    // Get unique categories
    const categories = ['All', ...Array.from(new Set(projects.items.map(p => p.category)))];

    // Filter projects
    const filteredProjects = filter === 'All'
        ? projects.items
        : projects.items.filter(p => p.category === filter);

    return (
        <section id="projects" className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="container">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center max-w-2xl mx-auto mb-12"
                >
                    <span
                        className="text-sm font-semibold uppercase tracking-wider"
                        style={{ color: primaryColor }}
                    >
                        {projects.subtitle}
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold mt-2">
                        {projects.title}
                    </h2>
                </motion.div>

                {/* Filter Buttons */}
                <div className="flex flex-wrap justify-center gap-3 mb-12">
                    {categories.map((category) => (
                        <button
                            key={category}
                            onClick={() => setFilter(category)}
                            className={`px-6 py-2 rounded-full font-medium transition-all ${filter === category
                                    ? 'text-white shadow-lg'
                                    : 'bg-white dark:bg-gray-800 hover:shadow-md'
                                }`}
                            style={
                                filter === category
                                    ? { backgroundColor: primaryColor }
                                    : { color: primaryColor }
                            }
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* Projects Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {filteredProjects.map((project, index) => (
                        <motion.div
                            key={project.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="group relative rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300"
                        >
                            {/* Image */}
                            <div className="relative aspect-[16/10] overflow-hidden">
                                <Image
                                    src={project.image}
                                    alt={project.title}
                                    fill
                                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                                    unoptimized
                                />
                                {/* Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            </div>

                            {/* Content */}
                            <div className="absolute bottom-0 left-0 right-0 p-6 text-white transform translate-y-6 group-hover:translate-y-0 transition-transform duration-300">
                                <span
                                    className="text-sm font-semibold px-3 py-1 rounded-full inline-block mb-2"
                                    style={{ backgroundColor: secondaryColor }}
                                >
                                    {project.category}
                                </span>
                                <h3 className="text-2xl font-bold mb-2">{project.title}</h3>
                                <p className="text-gray-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    {project.description}
                                </p>
                                {project.link && (
                                    <a
                                        href={project.link}
                                        className="inline-flex items-center gap-2 mt-4 font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                        style={{ color: primaryColor }}
                                    >
                                        View Project →
                                    </a>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ModularProjects;
