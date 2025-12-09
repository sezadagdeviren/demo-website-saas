'use client';

import { useCustomization } from '@/contexts/CustomizationContext';
import ModularHero from '@/components/ModularHero';
import ModularAbout from '@/components/ModularAbout';
import ModularServices from '@/components/ModularServices';
import ModularProjects from '@/components/ModularProjects';
import ModularTestimonials from '@/components/ModularTestimonials';
import ModularContact from '@/components/ModularContact';

// Component mapping
const COMPONENTS: Record<string, React.ComponentType> = {
  hero: ModularHero,
  about: ModularAbout,
  services: ModularServices,
  projects: ModularProjects,
  testimonials: ModularTestimonials,
  contact: ModularContact,
};

export default function Home() {
  const { customization, loading } = useCustomization();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
          <p className="text-gray-600">Loading portfolio...</p>
        </div>
      </div>
    );
  }

  // Get block order from customization or use default
  const defaultBlocks = [
    { id: 'hero', order: 1, visible: true, name: 'Hero Section' },
    { id: 'about', order: 2, visible: true, name: 'About Section' },
    { id: 'services', order: 3, visible: true, name: 'Services Section' },
    { id: 'projects', order: 4, visible: true, name: 'Projects Section' },
    { id: 'testimonials', order: 5, visible: true, name: 'Testimonials' },
    { id: 'contact', order: 6, visible: true, name: 'Contact Section' },
  ];

  const blocks = customization?.blockOrder?.blocks || defaultBlocks;

  // Sort blocks by order and filter visible ones
  const visibleBlocks = blocks
    .filter(block => block.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <>
      {visibleBlocks.map((block) => {
        const Component = COMPONENTS[block.id];
        if (!Component) {
          console.warn(`Component not found for block: ${block.id}`);
          return null;
        }
        return <Component key={block.id} />;
      })}
    </>
  );
}
