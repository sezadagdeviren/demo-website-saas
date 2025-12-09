'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { useCustomization } from '@/contexts/CustomizationContext';

const ModularAbout = () => {
    const { customization, portfolioData } = useCustomization();

    const about = portfolioData.about;
    const primaryColor = customization?.brandSettings?.primaryColor || '#3b82f6';
    const secondaryColor = customization?.brandSettings?.secondaryColor || '#8b5cf6';
    const aboutImage = customization?.visualContent?.aboutImage || about.image;

    return (
        <section id="about" className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="container">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Image */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="relative"
                    >
                        <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
                            <Image
                                src={aboutImage}
                                alt={about.title}
                                fill
                                className="object-cover"
                                unoptimized
                            />
                        </div>
                        {/* Decorative element */}
                        <div
                            className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full opacity-20 blur-2xl -z-10"
                            style={{ backgroundColor: secondaryColor }}
                        />
                    </motion.div>

                    {/* Content */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="space-y-6"
                    >
                        <div>
                            <span
                                className="text-sm font-semibold uppercase tracking-wider"
                                style={{ color: primaryColor }}
                            >
                                About Me
                            </span>
                            <h2 className="text-3xl md:text-4xl font-bold mt-2">
                                {about.title}
                            </h2>
                        </div>

                        <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                            {about.description}
                        </p>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-6 pt-6">
                            {about.stats.map((stat, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    className="text-center p-4 rounded-xl bg-white dark:bg-gray-800 shadow-md"
                                >
                                    <p
                                        className="text-3xl font-bold mb-1"
                                        style={{ color: index % 2 === 0 ? primaryColor : secondaryColor }}
                                    >
                                        {stat.value}
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {stat.label}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default ModularAbout;
