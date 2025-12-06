'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { ThemeConfig } from '../types';
import { lightTheme } from '../themes/light';

// Create theme context
interface ThemeContextType {
  theme: ThemeConfig;
  setTheme: (theme: ThemeConfig) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Theme provider props
interface ThemeProviderProps {
  theme?: ThemeConfig;
  children: ReactNode;
}

// CSS variable generator
const generateCssVariables = (theme: ThemeConfig): React.CSSProperties => {
  const variables: Record<string, string> = {
    '--color-primary': theme.colors.primary,
    '--color-secondary': theme.colors.secondary,
    '--color-background': theme.colors.background,
    '--color-text': theme.colors.text,
    '--font-heading': theme.fonts.heading,
    '--font-body': theme.fonts.body,
  };

  // Add optional color variables
  if (theme.colors.accent) variables['--color-accent'] = theme.colors.accent;
  if (theme.colors.success) variables['--color-success'] = theme.colors.success;
  if (theme.colors.warning) variables['--color-warning'] = theme.colors.warning;
  if (theme.colors.error) variables['--color-error'] = theme.colors.error;

  // Add border radius variables
  if (theme.borderRadius) {
    variables['--border-radius-small'] = theme.borderRadius.small;
    variables['--border-radius-medium'] = theme.borderRadius.medium;
    variables['--border-radius-large'] = theme.borderRadius.large;
  }

  // Add shadow variables
  if (theme.shadows) {
    variables['--shadow-small'] = theme.shadows.small;
    variables['--shadow-medium'] = theme.shadows.medium;
    variables['--shadow-large'] = theme.shadows.large;
  }

  return variables as React.CSSProperties;
};

// Theme provider component
export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  theme = lightTheme,
  children
}) => {
  const [currentTheme, setCurrentTheme] = React.useState<ThemeConfig>(theme);

  const cssVariables = generateCssVariables(currentTheme);

  return (
    <ThemeContext.Provider value={{ theme: currentTheme, setTheme: setCurrentTheme }}>
      <div style={cssVariables}>{children}</div>
    </ThemeContext.Provider>
  );
};

// Hook to use theme
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
};
