import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { getSiteConfig } from "@/lib/content";
import "./globals.css";

export function generateMetadata(): Metadata {
  const site = getSiteConfig();
  return {
    title: {
      default: site.meta.title,
      template: `%s | ${site.meta.title}`,
    },
    description: site.meta.description,
  };
}

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('kt-theme');
    var theme = (saved === 'light' || saved === 'dark')
      ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const site = getSiteConfig();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <div className="max-w-[660px] mx-auto px-4 sm:px-6 pt-7 sm:pt-11 pb-16">
          <Header site={site} />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
