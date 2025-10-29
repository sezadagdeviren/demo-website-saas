import { ThemeConfig } from '../types';

export const darkTheme: ThemeConfig = {
  colors: {
    primary: '#60a5fa', // Light blue
    secondary: '#34d399', // Light green
    background: '#111827', // Dark gray/blue
    text: '#f9fafb', // Off white
    accent: '#a78bfa', // Light purple
    success: '#34d399', // Light green
    warning: '#fbbf24', // Light yellow
    error: '#f87171', // Light red
  },
  fonts: {
    heading: 'Inter, system-ui, sans-serif',
    body: 'Inter, system-ui, sans-serif',
  },
  spacing: {
    unit: 4,
    scale: [0, 1, 2, 4, 8, 16, 32, 64, 128],
  },
  borderRadius: {
    small: '0.25rem',
    medium: '0.5rem',
    large: '1rem',
  },
  shadows: {
    small: '0 1px 2px 0 rgba(0, 0, 0, 0.25)',
    medium: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.26)',
    large: '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.25)',
  },
};
