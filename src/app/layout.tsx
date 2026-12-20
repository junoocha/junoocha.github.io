import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Caleb Cha is a developer and Western University CS grad. Mostly full-stack (React, Next.js, Supabase, Python), plus browser extensions, data tools and games.";

export const metadata: Metadata = {
  metadataBase: new URL("https://caleb-cha-portfolio.vercel.app"),
  title: "Caleb Cha | Full-stack developer",
  description,
  openGraph: {
    title: "Caleb Cha | Full-stack developer",
    description,
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#121212",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Lets CSS hide reveal targets before hydration; no-JS visitors still see everything. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
