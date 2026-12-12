import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter, Noto_Sans_Telugu } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n";
import { ScrollManager } from "@/components/ScrollManager";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const notoTelugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-telugu",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl), alternates: { canonical: "/" } } : {}),
  title: "MST-ATLC | MST AP & Telangana Leadership Council",
  description:
    "One Family. One Vision. One Leadership Network. An informal, community-led leadership network connecting active MST Blockchain leaders across Andhra Pradesh and Telangana.",
  keywords: [
    "MST-ATLC",
    "MST AP & Telangana Leadership Council",
    "MST Leadership Connect",
    "Andhra Pradesh",
    "Telangana",
    "Visakhapatnam",
  ],
  openGraph: {
    title: "MST-ATLC | MST AP & Telangana Leadership Council",
    description:
      "One Family. One Vision. One Leadership Network. Connecting active MST Blockchain leaders across Andhra Pradesh and Telangana.",
    type: "website",
    locale: "en_IN",
    siteName: "MST-ATLC",
  },
  twitter: {
    card: "summary_large_image",
    title: "MST-ATLC | MST AP & Telangana Leadership Council",
    description:
      "One Family. One Vision. One Leadership Network. Informal, community-led leadership network across AP & Telangana.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#087FC1",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${inter.variable} ${notoTelugu.variable} antialiased`}
    >
      <body className="min-h-screen bg-[#FFFFFF] text-[#111111] selection:bg-[#D5FF63] selection:text-[#111111]">
        <LanguageProvider>
          <ScrollManager />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
