'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Skeleton } from '@demo-saas/ui';
import { useCustomization } from '@/contexts/CustomizationContext';

const ModularHero = () => {
    const { customization, portfolioData, loading } = useCustomization();
    const [currentTitleIndex, setCurrentTitleIndex] = useState(0);

    // Get data
    const hero = portfolioData.hero;
    const primaryColor = customization?.brandSettings?.primaryColor || '#3b82f6';
    const secondaryColor = customization?.brandSettings?.secondaryColor || '#8b5cf6';
    const heroBanner = customization?.visualContent?.heroBanner || hero.image;

    // Animated titles
    const titles = [hero.title, hero.subtitle, 'Creative Professional', 'Problem Solver'];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTitleIndex((prev) => (prev + 1) % titles.length);
        }, 3000);

        return () => clearInterval(interval);
    }, [titles.length]);

    if (loading) {
        return (
            <section className="relative min-h-screen flex items-center pt-16">
                <div className="container">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <Skeleton className="w-48 h-8 rounded-full" />
                            <Skeleton className="w-full h-16" />
                            <Skeleton className="w-3/4 h-12" />
                            <Skeleton className="w-full h-24" />
                            <div className="flex gap-4">
                                <Skeleton className="w-32 h-12" />
                                <Skeleton className="w-32 h-12" />
                            </div>
                        </div>
                        <Skeleton className="aspect-square w-full rounded-3xl" />
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
            {/* Animated background pattern */}
            <div className="absolute inset-0 z-0 opacity-5">
                <div
                    className="absolute inset-0 [background-size:20px_20px]"
                    style={{
                        backgroundImage: `radial-gradient(${primaryColor} 1px, transparent 1px)`
                    }}
                />
            </div>

            {/* Gradient overlay */}
            <div
                className="absolute inset-0 z-0 opacity-10"
                style={{
                    background: `linear-gradient(135deg, ${primaryColor}20 0%, ${secondaryColor}20 100%)`
                }}
            />

            <div className="container relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Text Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="space-y-6"
                    >
                        {/* Greeting */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="inline-block"
                        >
                            <span
                                className="px-4 py-2 rounded-full text-sm font-medium"
                                style={{
                                    backgroundColor: `${primaryColor}15`,
                                    color: primaryColor
                                }}
                            >
                                👋 Welcome to my portfolio
                            </span>
                        </motion.div>

                        {/* Name */}
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                            Hi, I'm{' '}
                            <span
                                className="bg-clip-text text-transparent"
                                style={{
                                    backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`
                                }}
                            >
                                {hero.name}
                            </span>
                        </h1>

                        {/* Animated Title */}
                        <div className="h-16">
                            <motion.h2
                                key={currentTitleIndex}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.5 }}
                                className="text-2xl md:text-3xl lg:text-4xl font-semibold"
                                style={{ color: secondaryColor }}
                            >
                                {titles[currentTitleIndex]}
                            </motion.h2>
                        </div>

                        {/* Description */}
                        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-xl leading-relaxed">
                            {hero.description}
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-wrap gap-4 pt-4">
                            {hero.ctaButtons.map((button, index) => (
                                <motion.a
                                    key={index}
                                    href={button.link}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4 + index * 0.1 }}
                                    className={`px-8 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 ${button.variant === 'primary'
                                        ? 'text-white shadow-lg hover:shadow-xl'
                                        : 'border-2 hover:shadow-md'
                                        }`}
                                    style={
                                        button.variant === 'primary'
                                            ? {
                                                backgroundColor: primaryColor,
                                                borderColor: primaryColor,
                                            }
                                            : {
                                                borderColor: primaryColor,
                                                color: primaryColor,
                                            }
                                    }
                                >
                                    {button.text}
                                </motion.a>
                            ))}
                        </div>
                    </motion.div>

                    {/* Image */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="relative"
                    >
                        <div className="relative aspect-square max-w-lg mx-auto">
                            {/* Main image */}
                            <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl">
                                <Image
                                    src={heroBanner}
                                    alt={hero.name}
                                    fill
                                    className="object-cover"
                                    priority
                                    unoptimized
                                />
                                {/* Gradient overlay */}
                                <div
                                    className="absolute inset-0 mix-blend-multiply opacity-30"
                                    style={{
                                        background: `linear-gradient(135deg, ${primaryColor}80, ${secondaryColor}80)`
                                    }}
                                />
                            </div>

                            {/* Floating elements */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.6, type: 'spring' }}
                                className="absolute -top-6 -right-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4"
                            >
                                <div className="text-center">
                                    <p className="text-3xl font-bold" style={{ color: primaryColor }}>10+</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-300">Years Exp.</p>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.8, type: 'spring' }}
                                className="absolute -bottom-6 -left-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4"
                            >
                                <div className="text-center">
                                    <p className="text-3xl font-bold" style={{ color: secondaryColor }}>100+</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-300">Projects</p>
                                </div>
                            </motion.div>

                            {/* Decorative circles */}
                            <div
                                className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] rounded-full opacity-20 blur-3xl"
                                style={{ backgroundColor: primaryColor }}
                            />
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Debug info (development only) */}
            {process.env.NODE_ENV === 'development' && customization && (
                <div className="fixed bottom-4 right-4 bg-black/90 text-white p-4 rounded-lg text-xs max-w-xs z-50 space-y-1">
                    <p className="font-bold text-green-400">🎨 Customization Active</p>
                    <p><span className="text-gray-400">Primary:</span> {primaryColor}</p>
                    <p><span className="text-gray-400">Secondary:</span> {secondaryColor}</p>
                    <p><span className="text-gray-400">Name:</span> {hero.name}</p>
                    <p><span className="text-gray-400">Title:</span> {hero.title}</p>
                </div>
            )}
        </section>
    );
};

export default ModularHero;
