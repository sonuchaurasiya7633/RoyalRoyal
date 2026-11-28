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
  description: "Discover Rohit Royal Bridge, Delhi's coveted destination for professional salon, bespoke hair styling, beard sculpting, makeup, skin facials and luxury grooming. Book appointments online with Rohit Royal.",
  keywords: [
    "Rohit Royal",
    "Rohit Royal Bridge",
    "Rohit Royal Salon",
    "Rohit Royal Bridge Salon",
    "Rohit Royal Beauty Salon",
    "Rohit Royal Hair Salon",
    "Rohit Royal Unisex Salon",
    "Rohit Royal Bridge Beauty Services",
    "Rohit Royal Bridge Online Booking",
    "Luxury Salon Delhi",
    "Barber Sanctuary Delhi",
    "Connaught Place Salon",
    "Haute Grooming India"
  ],
  authors: [{ name: "Rohit Royal Bridge" }],
  creator: "Rohit Royal Bridge",
  publisher: "Rohit Royal Bridge",
  alternates: {
    canonical: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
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
  twitter: {
    card: "summary_large_image",
    title: "Rohit Royal Bridge | Rohit Royal Salon & Luxury Grooming",
    description: "Delhi's most coveted haute grooming destination. Where artistry meets obsession.",
    images: ["/logo.png"],
    creator: "@rohitroyal",
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
};

const salonStructuredData = {
  "@context": "https://schema.org",
  "@type": "BeautySalon",
  "@id": `${siteUrl}/#salon`,
  "name": "Rohit Royal Bridge",
  "alternateName": [
    "Rohit Royal",
    "Rohit Royal Salon",
    "Rohit Royal Beauty Salon",
    "Rohit Royal Hair Salon",
    "Rohit Royal Unisex Salon"
  ],
  "url": siteUrl,
  "logo": `${siteUrl}/logo.png`,
  "image": `${siteUrl}/images/hero-banner.png`,
  "description": "Rohit Royal Bridge is Delhi's premier haute grooming and contemporary salon sanctuary offering architect-level haircuts, royal beard sculpting, balayage, facials, and VIP suite appointments.",
  "telephone": "+91 98765 43210",
  "priceRange": "₹₹",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Block A, Inner Circle, Connaught Place",
    "addressLocality": "New Delhi",
    "addressRegion": "Delhi",
    "postalCode": "110001",
    "addressCountry": "IN"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 28.6328,
    "longitude": 77.2197
  },
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      "opens": "09:00",
      "closes": "21:30"
    }
  ],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "reviewCount": "142",
    "bestRating": "5",
    "worstRating": "1"
  },
  "paymentAccepted": "Cash, Credit Card, Debit Card, UPI, Net Banking, Razorpay",
  "currenciesAccepted": "INR"
};

const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  "name": "Rohit Royal Bridge",
  "url": siteUrl,
  "potentialAction": {
    "@type": "SearchAction",
    "target": `${siteUrl}/services?q={search_term_string}`,
    "query-input": "required name=search_term_string"
  }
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
        {/* Google Search Console Ownership Verification */}
        {process.env.GOOGLE_SITE_VERIFICATION && (
          <meta name="google-site-verification" content={process.env.GOOGLE_SITE_VERIFICATION} />
        )}
        {/* Schema.org Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(salonStructuredData) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteStructuredData) }}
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
