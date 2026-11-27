// ==============================================================================
// RRB SALON — CMS INITIAL DATA (Seeded from existing hardcoded content)
// ==============================================================================

import {
  CMSSite, CMSHero, CMSService, CMSGalleryItem, CMSTestimonial,
  CMSBlog, CMSFAQ, CMSStaffProfile, CMSPackage, CMSOffer
} from '@/types/cms';

export const INITIAL_CMS_SITE: CMSSite = {
  id: 'site-1',
  siteName: 'RohitRoyal Saloon',
  tagline: 'Your Style. Your Identity.',
  logoUrl: '/logo.png',
  faviconUrl: '/logo.png',
  primaryColor: '#0066FF',
  accentColor: '#C2185B',
  phone: '+91 98765 43210',
  email: 'hello@rohitroyal.com',
  address: 'Block A, Inner Circle, Connaught Place, New Delhi — 110001',
  whatsappNumber: '919876543210',
  instagramUrl: 'https://instagram.com/rohitroyal',
  facebookUrl: 'https://facebook.com/rohitroyal',
  youtubeUrl: 'https://youtube.com/@rohitroyal',
  twitterUrl: 'https://twitter.com/rohitroyal',
  workingHours: 'Mon–Sun: 09:00 AM – 09:30 PM',
  mapEmbedUrl: 'https://maps.google.com/maps?q=Connaught+Place+New+Delhi',
  metaTitle: 'RohitRoyal Saloon | Your Style. Your Identity.',
  metaDescription: 'Modern luxury men\'s grooming and contemporary barber shop. Bespoke haircuts, beard sculpting, hair wash, and VIP suite appointments.',
  announcementBarText: '✨ Book Online & Get 10% Off Your First Visit — Limited Slots!',
  announcementBarEnabled: true,
  updatedAt: new Date().toISOString(),
};

export const INITIAL_CMS_HEROES: CMSHero[] = [
  {
    id: 'hero-1',
    headline: 'Your Style. Your Identity.',
    subheadline: 'Delhi\'s most coveted haute grooming destination. Where artistry meets obsession.',
    ctaPrimaryText: 'Book Appointment',
    ctaPrimaryLink: '#booking',
    ctaSecondaryText: 'Explore Services',
    ctaSecondaryLink: '#services',
    backgroundType: 'image',
    backgroundUrl: '/images/hero-banner.png',
    status: 'published',
    sortOrder: 1,
    updatedAt: new Date().toISOString(),
  }
];

export const INITIAL_CMS_SERVICES: CMSService[] = [
  {
    id: 'cms-srv-1',
    name: 'Precision Haircut & Style',
    categoryId: 'cat-1',
    description: 'An architect-level precision cut tailored to your face architecture. Includes shampoo + blow-dry + hand styling with premium K18 treatment.',
    shortDescription: 'Tailored precision cut for your face architecture.',
    price: 1200,
    discountedPrice: undefined,
    durationMinutes: 60,
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
    tags: ['haircut', 'styling', 'popular'],
    status: 'published',
    sortOrder: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cms-srv-2',
    name: 'Luxury Beard Ritual',
    categoryId: 'cat-2',
    description: 'Hot towel prep, royal razor shave, beard sculpting and deep conditioning with luxury argan beard oil.',
    shortDescription: 'Hot towel + razor shave + beard sculpting.',
    price: 900,
    durationMinutes: 45,
    imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80',
    tags: ['beard', 'grooming', 'popular'],
    status: 'published',
    sortOrder: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cms-srv-3',
    name: 'Gold Radiance Facial',
    categoryId: 'cat-3',
    description: 'Deep cleanse + 24K gold mask + extraction + hyaluronic serum + head massage. Visible glow guaranteed.',
    shortDescription: '24K gold mask + extraction + serum.',
    price: 2800,
    durationMinutes: 75,
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
    tags: ['facial', 'skin', 'luxury'],
    status: 'published',
    sortOrder: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cms-srv-4',
    name: 'Premium Hair Colour',
    categoryId: 'cat-4',
    description: 'Global colour, balayage or highlights using L\'Oreal Inoa (ammonia-free) system with scalp protection barrier.',
    shortDescription: 'L\'Oreal Inoa ammonia-free colour system.',
    price: 3500,
    durationMinutes: 120,
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
    tags: ['colour', 'balayage', 'highlights'],
    status: 'published',
    sortOrder: 4,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cms-srv-5',
    name: 'Royal Head Spa',
    categoryId: 'cat-5',
    description: 'Scalp detox + Ayurvedic oil therapy + warm compress + champagne scalp massage for deep relaxation.',
    shortDescription: 'Ayurvedic oil therapy + scalp massage.',
    price: 2200,
    durationMinutes: 90,
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
    tags: ['spa', 'relaxation', 'hair'],
    status: 'published',
    sortOrder: 5,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cms-srv-6',
    name: 'Signature Manicure & Pedicure',
    categoryId: 'cat-6',
    description: 'Luxury nail restoration with exfoliating scrub, cuticle care, gel finish & reflexology foot massage.',
    shortDescription: 'Gel finish + reflexology foot massage.',
    price: 1800,
    durationMinutes: 90,
    imageUrl: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=80',
    tags: ['nails', 'manicure', 'pedicure'],
    status: 'published',
    sortOrder: 6,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const INITIAL_CMS_GALLERY: CMSGalleryItem[] = [
  {
    id: 'gal-1', type: 'gallery', title: 'Modern Fade', description: 'Clean skin fade with textured top',
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80',
    category: 'haircut', tags: ['fade', 'modern'], status: 'published', sortOrder: 1, createdAt: new Date().toISOString(),
  },
  {
    id: 'gal-2', type: 'gallery', title: 'Beard Craft', description: 'Precision beard sculpting',
    imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80',
    category: 'beard', tags: ['beard', 'grooming'], status: 'published', sortOrder: 2, createdAt: new Date().toISOString(),
  },
  {
    id: 'gal-3', type: 'gallery', title: 'Colour Transformation', description: 'Balayage masterpiece',
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
    category: 'colour', tags: ['balayage', 'colour'], status: 'published', sortOrder: 3, createdAt: new Date().toISOString(),
  },
  {
    id: 'gal-4', type: 'gallery', title: 'Royal Interior', description: 'Our premium salon ambiance',
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
    category: 'salon', tags: ['interior', 'luxury'], status: 'published', sortOrder: 4, createdAt: new Date().toISOString(),
  },
  {
    id: 'gal-5', type: 'gallery', title: 'Skin Glow', description: 'Post-facial radiance',
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
    category: 'facial', tags: ['skin', 'glow'], status: 'published', sortOrder: 5, createdAt: new Date().toISOString(),
  },
  {
    id: 'gal-6', type: 'gallery', title: 'Master at Work', description: 'Expert barber crafting perfection',
    imageUrl: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=600&q=80',
    category: 'barber', tags: ['craft', 'barber'], status: 'published', sortOrder: 6, createdAt: new Date().toISOString(),
  },
];

export const INITIAL_CMS_TESTIMONIALS: CMSTestimonial[] = [
  {
    id: 'test-1', customerName: 'Aryan Mehta', customerAvatar: 'https://i.pravatar.cc/80?img=11',
    rating: 5, review: 'Absolutely world-class. The precision haircut and hot towel shave were immaculate. Rohit\'s team are magicians.',
    serviceReceived: 'Precision Haircut + Beard Ritual', status: 'published', sortOrder: 1, createdAt: new Date().toISOString(),
  },
  {
    id: 'test-2', customerName: 'Kabir Singh', customerAvatar: 'https://i.pravatar.cc/80?img=22',
    rating: 5, review: 'The Gold Facial left my skin absolutely glowing. Worth every rupee. Booked my second session already.',
    serviceReceived: 'Gold Radiance Facial', status: 'published', sortOrder: 2, createdAt: new Date().toISOString(),
  },
  {
    id: 'test-3', customerName: 'Dev Sharma', customerAvatar: 'https://i.pravatar.cc/80?img=33',
    rating: 5, review: 'Best salon experience in Delhi. Premium products, spotless hygiene, and genuinely talented stylists.',
    serviceReceived: 'Royal Head Spa', status: 'published', sortOrder: 3, createdAt: new Date().toISOString(),
  },
  {
    id: 'test-4', customerName: 'Viren Kapoor', customerAvatar: 'https://i.pravatar.cc/80?img=44',
    rating: 5, review: 'My balayage turned out better than any Instagram picture. These guys really understand colour science.',
    serviceReceived: 'Premium Hair Colour', status: 'published', sortOrder: 4, createdAt: new Date().toISOString(),
  },
];

export const INITIAL_CMS_FAQS: CMSFAQ[] = [
  {
    id: 'faq-1', question: 'Do you take walk-in appointments?',
    answer: 'We recommend booking online for guaranteed slots. Walk-ins are welcome subject to availability, especially on weekdays.',
    category: 'booking', status: 'published', sortOrder: 1,
  },
  {
    id: 'faq-2', question: 'How do I reschedule or cancel my appointment?',
    answer: 'You can manage your bookings from your profile dashboard. Cancellations are free up to 2 hours before your slot.',
    category: 'booking', status: 'published', sortOrder: 2,
  },
  {
    id: 'faq-3', question: 'What payment methods do you accept?',
    answer: 'We accept all major payment modes — Razorpay (UPI, Cards, Net Banking, Wallets) and cash payment at the salon.',
    category: 'payment', status: 'published', sortOrder: 3,
  },
  {
    id: 'faq-4', question: 'Do you offer home service?',
    answer: 'Yes! Our verified freelancer professionals offer home service. Book from our Freelancer Marketplace.',
    category: 'service', status: 'published', sortOrder: 4,
  },
  {
    id: 'faq-5', question: 'How do I join as a freelancer?',
    answer: 'Click "Join as a Freelancer" in the navigation. Fill in your application and our team will review it within 2–3 business days.',
    category: 'freelancer', status: 'published', sortOrder: 5,
  },
];

export const INITIAL_CMS_STAFF: CMSStaffProfile[] = [
  {
    id: 'staff-1', name: 'Rohit Verma', role: 'Master Barber & Founder', bio: '15+ years of expertise in precision cuts, royal beard sculpting, and bespoke grooming rituals.',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    specializations: ['Precision Cuts', 'Beard Sculpting', 'Fade Artistry'], experience: '15+ years', rating: 4.9, status: 'published', sortOrder: 1,
  },
  {
    id: 'staff-2', name: 'Sanjay Kumar', role: 'Senior Hair Colourist', bio: 'Certified L\'Oreal Professionnel and Wella Colour specialist with 10 years of transformational colour work.',
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    specializations: ['Balayage', 'Global Colour', 'Keratin Treatments'], experience: '10+ years', rating: 4.8, status: 'published', sortOrder: 2,
  },
  {
    id: 'staff-3', name: 'Priya Sharma', role: 'Skin & Beauty Expert', bio: 'VLCC and Schwarzkopf certified aesthetician specialising in Korean facials and anti-aging treatments.',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    specializations: ['Gold Facials', 'Skin Detox', 'Anti-Aging'], experience: '8+ years', rating: 4.9, status: 'published', sortOrder: 3,
  },
];

export const INITIAL_CMS_PACKAGES: CMSPackage[] = [
  {
    id: 'pkg-1', name: 'The Royal Grooming Ritual', description: 'Our signature full-service experience combining the best of haircut, beard, skin and scalp care.',
    price: 4999, originalPrice: 7900, services: ['Precision Haircut', 'Luxury Beard Ritual', 'Gold Radiance Facial', 'Royal Head Spa'],
    durationMinutes: 240, imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
    badge: 'Most Popular', status: 'published', sortOrder: 1,
  },
  {
    id: 'pkg-2', name: 'Premier Couple Package', description: 'Two premium haircut & styling sessions — the ideal gift for a couple who values style.',
    price: 2199, originalPrice: 2800, services: ['2× Precision Haircut', '2× Deep Conditioning', 'Couple Styling Session'],
    durationMinutes: 120, imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
    badge: 'Gift Ready', status: 'published', sortOrder: 2,
  },
];

export const INITIAL_CMS_OFFERS: CMSOffer[] = [
  {
    id: 'offer-1', title: 'First Visit Offer', description: 'Get 10% off on your first appointment at any RohitRoyal studio.',
    discountType: 'percentage', discountValue: 10, couponCode: 'WELCOME10',
    validUntil: '2026-12-31', imageUrl: '', status: 'published', createdAt: new Date().toISOString(),
  },
  {
    id: 'offer-2', title: 'Weekend Special', description: 'Flat ₹200 off on all services booked on Saturday or Sunday.',
    discountType: 'fixed', discountValue: 200, couponCode: 'WEEKEND200',
    validUntil: '2026-12-31', imageUrl: '', status: 'published', createdAt: new Date().toISOString(),
  },
];

export const INITIAL_CMS_BLOGS: CMSBlog[] = [
  {
    id: 'blog-1',
    title: 'The Art of the Perfect Fade: A Royal Guide',
    slug: 'art-of-perfect-fade',
    excerpt: 'Master barber Rohit Verma breaks down the anatomy of a flawless fade cut.',
    content: `<h2>What is a Fade?</h2><p>A fade is a classic barbershop cut where hair transitions from very short at the bottom to progressively longer on top...</p>`,
    coverImageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1200&q=80',
    authorName: 'Rohit Verma', authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80',
    tags: ['haircut', 'fade', 'barbering'],
    metaTitle: 'The Perfect Fade Cut Guide | RohitRoyal', metaDescription: 'Expert guide on fade haircut styles.',
    status: 'published', publishedAt: '2026-10-01T10:00:00Z', createdAt: '2026-10-01T10:00:00Z', updatedAt: '2026-10-01T10:00:00Z',
  },
];
