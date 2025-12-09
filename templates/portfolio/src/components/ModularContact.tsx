'use client';

import { motion } from 'framer-motion';
import { useCustomization } from '@/contexts/CustomizationContext';
import { Mail, Phone, MapPin } from 'lucide-react';

const ModularContact = () => {
    const { customization, portfolioData } = useCustomization();

    const contact = portfolioData.contact;
    const primaryColor = customization?.brandSettings?.primaryColor || '#3b82f6';
    const secondaryColor = customization?.brandSettings?.secondaryColor || '#8b5cf6';

    const contactInfo = [
        { icon: Mail, label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
        { icon: Phone, label: 'Phone', value: contact.phone, href: `tel:${contact.phone}` },
        { icon: MapPin, label: 'Location', value: contact.address, href: '#' },
    ];

    return (
        <section id="contact" className="py-20 bg-gray-50 dark:bg-gray-900">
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
                        {contact.subtitle}
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold mt-2">
                        {contact.title}
                    </h2>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Contact Info */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="space-y-6"
                    >
                        {contactInfo.map((info, index) => (
                            <motion.a
                                key={index}
                                href={info.href}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-shadow group"
                            >
                                <div
                                    className="w-12 h-12 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform"
                                    style={{ backgroundColor: `${primaryColor}15` }}
                                >
                                    <info.icon className="w-6 h-6" style={{ color: primaryColor }} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{info.label}</p>
                                    <p className="font-semibold">{info.value}</p>
                                </div>
                            </motion.a>
                        ))}

                        {/* Social Links */}
                        <div className="pt-6">
                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">
                                Follow Me
                            </p>
                            <div className="flex gap-4">
                                {contact.social.map((social, index) => (
                                    <motion.a
                                        key={index}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        initial={{ opacity: 0, scale: 0 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                        whileHover={{ scale: 1.1 }}
                                        className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all"
                                        style={{
                                            backgroundColor: index % 2 === 0 ? primaryColor : secondaryColor
                                        }}
                                    >
                                        <span className="text-xl">{social.icon === 'linkedin' ? '💼' : social.icon === 'twitter' ? '🐦' : social.icon === 'github' ? '💻' : '🎨'}</span>
                                    </motion.a>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Contact Form */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8"
                    >
                        <form className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium mb-2">Name</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:border-transparent dark:bg-gray-700"
                                    style={{
                                        '--tw-ring-color': primaryColor
                                    } as any}
                                    placeholder="Your name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Email</label>
                                <input
                                    type="email"
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:border-transparent dark:bg-gray-700"
                                    style={{
                                        '--tw-ring-color': primaryColor
                                    } as any}
                                    placeholder="your@email.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Message</label>
                                <textarea
                                    rows={4}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:border-transparent dark:bg-gray-700"
                                    style={{
                                        '--tw-ring-color': primaryColor
                                    } as any}
                                    placeholder="Your message..."
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 rounded-lg font-semibold text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                                style={{ backgroundColor: primaryColor }}
                            >
                                Send Message
                            </button>
                        </form>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default ModularContact;
