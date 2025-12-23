'use client';

import React, { createContext, useContext, ReactNode, useEffect, useState } from 'react';
import { ThemeConfig, SiteCustomization } from '../types';
import { lightTheme } from '../themes/light';

// Create theme context
interface ThemeContextType {
  theme: ThemeConfig;
  setTheme: (theme: ThemeConfig) => void;
  customization: SiteCustomization | null;
  loading: boolean;
  siteId: string | null;
  refresh: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Theme provider props
interface ThemeProviderProps {
  theme?: ThemeConfig;
  children: ReactNode;
  initialCustomization?: SiteCustomization;
  preview?: boolean; // New prop to enable/disable polling
}

// Get site slug from hostname
const getSiteSlug = (): string => {
  if (typeof window === 'undefined') return '';
  const hostname = window.location.hostname;
  const parts = hostname.split('.');
  // Handle cases like local dev or subdomains
  if (parts.length > 1 && parts[parts.length - 1].length <= 3) {
    // Looks like a real domain (e.g., mysite.local)
    return parts[0];
  }
  return parts[0] || '';
};

// CSS variable generator
const generateCssVariables = (customization: SiteCustomization | null, defaultTheme: ThemeConfig): React.CSSProperties => {
  const variables: Record<string, string> = {
    '--color-primary': customization?.brandSettings?.primaryColor || defaultTheme.colors.primary,
    '--color-secondary': customization?.brandSettings?.secondaryColor || defaultTheme.colors.secondary,
    '--color-background': defaultTheme.colors.background,
    '--color-text': defaultTheme.colors.text,
    '--font-heading': customization?.typography?.headingFont || defaultTheme.fonts.heading,
    '--font-body': customization?.typography?.bodyFont || defaultTheme.fonts.body,
    '--font-size-base': `${customization?.typography?.baseSize || 16}px`,
  };

  // Add border radius variables
  if (defaultTheme.borderRadius) {
    variables['--border-radius-small'] = defaultTheme.borderRadius.small;
    variables['--border-radius-medium'] = defaultTheme.borderRadius.medium;
    variables['--border-radius-large'] = defaultTheme.borderRadius.large;
  }

  return variables as React.CSSProperties;
};

// Google Fonts Loader
const loadGoogleFonts = (fonts: string[]) => {
  if (typeof window === 'undefined' || fonts.length === 0) return;

  const uniqueFonts = Array.from(new Set(fonts)).filter(Boolean);
  const fontLink = `https://fonts.googleapis.com/css2?family=${uniqueFonts.map(f => f.replace(/ /g, '+')).join('&family=')}&display=swap`;

  let link = document.getElementById('google-fonts-loader') as HTMLLinkElement;
  if (!link) {
    link = document.createElement('link');
    link.id = 'google-fonts-loader';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  link.href = fontLink;
};

// Theme provider component
export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  theme = lightTheme,
  children,
  initialCustomization,
  preview: propPreview
}) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>(theme);
  const [customization, setCustomization] = useState<SiteCustomization | null>(initialCustomization || null);
  const [loading, setLoading] = useState(!initialCustomization);
  const [siteId, setSiteId] = useState<string | null>(null);
  const [lastFetched, setLastFetched] = useState<number>(0);

  // Auto-detect preview mode from URL or iframe
  const [preview, setPreview] = useState(propPreview);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isIframe = window.self !== window.top;
      const isPreviewParam = window.location.search.includes('preview=true');
      if (isIframe || isPreviewParam) {
        setPreview(true);
      }
    }
  }, [propPreview]);

  const loadCustomization = async (isManual = false) => {
    // Only fetch if it's the first time, manual refresh, or preview mode is on
    const now = Date.now();
    if (!isManual && !preview && lastFetched > 0) return;

    // Simple debounce for polling
    if (!isManual && now - lastFetched < 2000) return;

    try {
      const slug = getSiteSlug();
      if (!slug) return;

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.64.3:4000/api/v1';

      // Fetch site data from the public endpoint (no auth required)
      // Remove trailing /api/v1 if present in apiUrl to avoid duplication if the endpoint also adds it
      const normalizedApiUrl = apiUrl.endsWith('/api/v1') ? apiUrl.slice(0, -7) : apiUrl;
      const res = await fetch(`${normalizedApiUrl}/api/v1/sites/public/${slug}`);
      if (!res.ok) throw new Error('Failed to fetch site data');

      const result = await res.json();
      if (result.status === 'success' && result.data) {
        const site = result.data;
        setSiteId(site.id);

        if (site.configuration) {
          setCustomization(site.configuration);
          setLastFetched(now);
        }
      }
    } catch (error) {
      console.error('Error loading customization in ThemeProvider:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomization();

    // Quick Edit communication
    const handleClick = (e: MouseEvent) => {
      if (typeof window === 'undefined') return;

      const target = e.target as HTMLElement;
      const blockElement = target.closest('[data-block-id]');

      if (blockElement) {
        const blockId = blockElement.getAttribute('data-block-id');
        window.parent.postMessage({ type: 'edit-block', blockId }, '*');
      }
    };

    window.addEventListener('click', handleClick);

    // Only set interval in preview mode
    let interval: NodeJS.Timeout | null = null;
    if (preview) {
      interval = setInterval(() => loadCustomization(), 5000);
    }

    return () => {
      window.removeEventListener('click', handleClick);
      if (interval) clearInterval(interval);
    };
  }, [preview]);

  useEffect(() => {
    if (customization?.typography) {
      const fontsToLoad = [];
      if (customization.typography.headingFont) fontsToLoad.push(customization.typography.headingFont);
      if (customization.typography.bodyFont) fontsToLoad.push(customization.typography.bodyFont);
      loadGoogleFonts(fontsToLoad);
    }
  }, [customization?.typography]);

  // SEO Injection effect
  useEffect(() => {
    if (typeof window === 'undefined' || !customization?.seo) return;

    const { title, description, keywords, ogImage, noIndex } = customization.seo;

    if (title) document.title = title;

    // Update meta tags
    const updateMeta = (name: string, content: string, property = false) => {
      let el = document.querySelector(property ? `meta[property="${name}"]` : `meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        if (property) el.setAttribute('property', name);
        else el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    if (description) updateMeta('description', description);
    if (keywords) updateMeta('keywords', keywords);
    if (ogImage) {
      updateMeta('og:image', ogImage, true);
      updateMeta('twitter:image', ogImage);
    }
    if (noIndex) updateMeta('robots', 'noindex');
    else updateMeta('robots', 'index, follow');

  }, [customization?.seo]);

  // Analytics Injection effect
  useEffect(() => {
    if (typeof window === 'undefined' || !customization?.analytics) return;

    const { googleAnalyticsId, facebookPixelId, tagManagerId } = customization.analytics;

    // Gtag.js
    if (googleAnalyticsId && !document.getElementById('google-analytics-script')) {
      const script = document.createElement('script');
      script.id = 'google-analytics-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`;
      document.head.appendChild(script);

      const inlineScript = document.createElement('script');
      inlineScript.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${googleAnalyticsId}');
      `;
      document.head.appendChild(inlineScript);
    }

    // FB Pixel
    if (facebookPixelId && !document.getElementById('facebook-pixel-script')) {
      const inlineScript = document.createElement('script');
      inlineScript.id = 'facebook-pixel-script';
      inlineScript.innerHTML = `
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${facebookPixelId}');
        fbq('track', 'PageView');
      `;
      document.head.appendChild(inlineScript);
    }

    // GTM
    if (tagManagerId && !document.getElementById('gtm-script')) {
      const inlineScript = document.createElement('script');
      inlineScript.id = 'gtm-script';
      inlineScript.innerHTML = `
        (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${tagManagerId}');
      `;
      document.head.appendChild(inlineScript);
    }

  }, [customization?.analytics]);

  // Head Scripts effect
  useEffect(() => {
    if (typeof window === 'undefined' || !customization?.customCode?.headScripts) return;

    customization.customCode.headScripts.forEach((scriptStr, index) => {
      const id = `head-script-${index}`;
      if (!document.getElementById(id)) {
        const script = document.createElement('div'); // Using a div wrapper to inject arbitrary HTML
        script.id = id;
        script.innerHTML = scriptStr;
        document.head.appendChild(script);
      }
    });
  }, [customization?.customCode?.headScripts]);

  const cssVariables = generateCssVariables(customization, currentTheme);

  return (
    <ThemeContext.Provider value={{
      theme: currentTheme,
      setTheme: setCurrentTheme,
      customization,
      loading,
      siteId,
      refresh: () => loadCustomization(true)
    }}>
      <div style={cssVariables}>
        {/* Inject Custom CSS */}
        {customization?.customCode?.customCSS && (
          <style dangerouslySetInnerHTML={{ __html: customization.customCode.customCSS }} />
        )}

        {/* Inject Custom JS */}
        {customization?.customCode?.customJS && (
          <script dangerouslySetInnerHTML={{ __html: customization.customCode.customJS }} />
        )}

        {/* Inject Body Scripts */}
        {customization?.customCode?.bodyScripts?.map((script, index) => (
          <div key={`body-script-${index}`} dangerouslySetInnerHTML={{ __html: script }} />
        ))}

        <div className="theme-content">
          {children}
        </div>
      </div>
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
