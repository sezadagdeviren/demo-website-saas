import { ThemeConfig } from '../types';

export const lightTheme: ThemeConfig = {
  colors: {
    primary: '#3b82f6', // Blue
    secondary: '#10b981', // Green
    background: '#ffffff', // White
    text: '#1f2937', // Dark gray
    accent: '#8b5cf6', // Purple
    success: '#10b981', // Green
    warning: '#f59e0b', // Yellow
    error: '#ef4444', // Red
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
    small: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    medium: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    large: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
};
