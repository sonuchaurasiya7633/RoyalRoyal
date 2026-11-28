import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { CMSProvider } from "@/context/CMSContext";
import { ToastProvider } from "@/context/ToastContext";
import { RitualCartProvider } from "@/context/RitualCartContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import RitualCartDrawer from "@/components/RitualCartDrawer";
import FloatingRitualBar from "@/components/FloatingRitualBar";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#09030A",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Rohit Royal Bridge | Rohit Royal Salon & Luxury Grooming Services",
    template: "%s | Rohit Royal Bridge"
  },
  description: "Discover Rohit Royal Bridge, your destination for professional salon, hair styling, beard sculpting, makeup and luxury beauty services. Book online with Rohit Royal.",
  keywords: [
    "Rohit Royal",
    "Rohit Royal Bridge",
    "Rohit Royal Salon",
    "Rohit Royal Bridge Salon",
    "Rohit Royal Beauty Salon",
    "Rohit Royal Hair Salon",
    "Rohit Royal Unisex Salon",
    "Rohit Royal Bridge Beauty Services",
    "Rohit Royal Bridge Online Booking"
  ],
  authors: [{ name: "Rohit Royal Bridge" }],
  creator: "Rohit Royal Bridge",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Rohit Royal Bridge | Rohit Royal Salon & Beauty Services",
    description: "Discover Rohit Royal Bridge, your premier destination for professional salon and luxury grooming.",
    url: siteUrl,
    siteName: "Rohit Royal Bridge",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 800,
        alt: "Rohit Royal Bridge Logo Crest",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#101010] text-[#F5F5F5] selection:bg-[#C6A66B]/30 selection:text-[#F5E6CC] overflow-x-hidden w-full relative">
        <ThemeProvider>
          <AppProvider>
            <CMSProvider>
              <ToastProvider>
                <RitualCartProvider>
                  <Navbar />
                  <main className="flex-grow w-full overflow-x-hidden pb-12 sm:pb-16 lg:pb-0">
                    {children}
                  </main>
                  <Footer />
                  <WhatsAppButton />
                  <RitualCartDrawer />
                  <FloatingRitualBar />
                </RitualCartProvider>
              </ToastProvider>
            </CMSProvider>
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
