import type { Metadata } from "next";
import HyperspeedBackground from "@/components/HyperspeedBackground";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "YOUR PE's — Project Executors | Your Idea + Our Execution = Your Perfect Project",
  description:
    "Academic project execution platform where students submit requests, chat directly with admins to discuss scope and pricing, track progress, and download completed projects.",
  icons: {
    icon: "/logo.png",
  },
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var t = localStorage.getItem('yourpe_theme');
    if (t === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col text-slate-900 antialiased dark:text-slate-100">
        <ThemeProvider>
          <HyperspeedBackground />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
