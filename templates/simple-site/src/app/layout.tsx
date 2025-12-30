import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { headers } from "next/headers";
import { getSiteContent } from "@/lib/content";
import React from "react";

// Simplified font variables for stability in Docker build
const fontSans = "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif";
const fontSerif = "Newsreader, ui-serif, Georgia, serif";

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const host = headers().get('host') || '';
  const config = await getSiteContent(host);

  return {
    title: config?.siteName || "Journal",
    description: config?.visual.heroSubtitle || "Professional insights and analysis.",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  children: any;
}>) {
  const host = headers().get('host') || '';
  const config = await getSiteContent(host);
  const primaryColor = config?.brand.primaryColor || '#000000';

  return (
    <html lang="tr" suppressHydrationWarning>
      <body
        className="antialiased"
        style={{
          // @ts-expect-error - custom property
          '--primary-color': primaryColor,
          fontFamily: fontSans,
          '--font-serif': fontSerif,
          '--font-sans': fontSans
        }}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
