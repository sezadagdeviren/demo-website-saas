'use client';

import { motion } from 'framer-motion';
import { useCustomization } from '@/contexts/CustomizationContext';

const ModularServices = () => {
    const { customization, portfolioData } = useCustomization();

    const services = portfolioData.services;
    const primaryColor = customization?.brandSettings?.primaryColor || '#3b82f6';
    const secondaryColor = customization?.brandSettings?.secondaryColor || '#8b5cf6';

    return (
        <section id="services" className="py-20">
            <div className="container">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center max-w-2xl mx-auto mb-16"
                >
                    <span
                        className="text-sm font-semibold uppercase tracking-wider"
                        style={{ color: primaryColor }}
                    >
                        {services.subtitle}
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold mt-2">
                        {services.title}
                    </h2>
                </motion.div>

                {/* Services Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {services.items.map((service, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ y: -10 }}
                            className="p-6 rounded-2xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-2xl transition-all duration-300 group"
                        >
                            {/* Icon */}
                            <div
                                className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform"
                                style={{
                                    backgroundColor: `${index % 2 === 0 ? primaryColor : secondaryColor}15`
                                }}
                            >
                                {service.icon}
                            </div>

                            {/* Title */}
                            <h3 className="text-xl font-bold mb-3">
                                {service.title}
                            </h3>

                            {/* Description */}
                            <p className="text-gray-600 dark:text-gray-300">
                                {service.description}
                            </p>

                            {/* Hover indicator */}
                            <div
                                className="h-1 w-0 group-hover:w-full transition-all duration-300 mt-4 rounded-full"
                                style={{ backgroundColor: index % 2 === 0 ? primaryColor : secondaryColor }}
                            />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ModularServices;
