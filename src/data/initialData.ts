import { Salon, ServiceCategory, SalonService, Appointment, Complaint, Review, User, NotificationItem } from '@/types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-demo-guest',
    name: 'Demo VIP Guest',
    email: 'demo@rohitroyal.com',
    phone: '+91 98000 11223',
    role: 'CUSTOMER',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    createdAt: '2026-01-15T10:00:00Z',
    isBlocked: false,
  },
  {
    id: 'user-cust-1',
    name: 'Sonu Kumar',
    email: 'customer@rohitroyal.com',
    phone: '+91 98765 43210',
    role: 'CUSTOMER',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
    createdAt: '2026-01-10T10:00:00Z',
    isBlocked: false,
  },
  {
    id: 'user-shop-1',
    name: 'Rajesh Sharma',
    email: 'shopadmin@rohitroyal.com',
    phone: '+91 98111 22334',
    role: 'SHOP_ADMIN',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=300&q=80',
    createdAt: '2026-01-05T10:00:00Z',
    isBlocked: false,
  },
  {
    id: 'user-super-1',
    name: 'Rohit Royal (Platform Owner)',
    email: 'superadmin@rohitroyal.com',
    phone: '+91 99999 88888',
    role: 'SUPER_ADMIN',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    createdAt: '2025-12-01T10:00:00Z',
    isBlocked: false,
  }
];

export const INITIAL_CATEGORIES: ServiceCategory[] = [
  { id: 'cat-1', name: 'Hair Styling & Cuts', description: 'Precision cuts, blowouts, and royal styling.', icon: 'Scissors' },
  { id: 'cat-2', name: 'Beard Grooming & Spa', description: 'Beard shaping, hot towel treatment, and luxury oils.', icon: 'Sparkles' },
  { id: 'cat-3', name: 'Skin Care & Facials', description: 'Deep cleansing, gold radiance facial, and exfoliation.', icon: 'Flame' },
  { id: 'cat-4', name: 'Hair Coloring & Keratin', description: 'Global coloring, balayage, and keratin restoration.', icon: 'Palette' },
  { id: 'cat-5', name: 'Royal Head & Body Massage', description: 'De-stress therapies with organic aromatic herbs.', icon: 'Heart' },
  { id: 'cat-6', name: 'Manicure & Pedicure', description: 'Luxury nail care and reflexology massage.', icon: 'Hand' },
];

export const INITIAL_SALONS: Salon[] = [
  {
    id: 'salon-1',
    name: 'RohitRoyal Luxury Flagship Salon',
    slug: 'rohitroyal-flagship-connaught-place',
    tagline: 'The Apex of Haute Grooming & Regal Care',
    description: 'Our flagship studio brings together master barbers, bespoke skin specialists, and a lavish royal ambiance crafted for connoisseurs of luxury.',
    address: 'Block A, Inner Circle, Connaught Place',
    city: 'New Delhi',
    state: 'Delhi',
    zipCode: '110001',
    latitude: 28.6328,
    longitude: 77.2197,
    phone: '+91 11 4567 8900',
    email: 'cp@rohitroyal.com',
    rating: 4.9,
    totalReviews: 142,
    images: [
      'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=800&q=80'
    ],
    bannerImage: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
    openingHours: '09:00 AM - 09:30 PM',
    openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    isActive: true,
    isApproved: true,
    shopAdminId: 'user-shop-1',
    createdAt: '2026-01-01T08:00:00Z',
  },
  {
    id: 'salon-2',
    name: 'RohitRoyal Signature Studio',
    slug: 'rohitroyal-signature-south-ex',
    tagline: 'Contemporary Elegance & Signature Styling',
    description: 'Designed for effortless urban refinement. Experience specialized hair craft, revitalizing facial detoxes, and five-star hospitality.',
    address: 'F-14, South Extension Part 1',
    city: 'New Delhi',
    state: 'Delhi',
    zipCode: '110049',
    latitude: 28.5729,
    longitude: 77.2227,
    phone: '+91 11 4890 1234',
    email: 'southex@rohitroyal.com',
    rating: 4.8,
    totalReviews: 98,
    images: [
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80'
    ],
    bannerImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
    openingHours: '10:00 AM - 09:00 PM',
    openDays: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    isActive: true,
    isApproved: true,
    shopAdminId: 'user-shop-1',
    createdAt: '2026-01-15T08:00:00Z',
  },
  {
    id: 'salon-3',
    name: 'RohitRoyal Spa & Grooming Lounge',
    slug: 'rohitroyal-lounge-gurugram',
    tagline: 'Regal Serenity & Elite Hair Sculpting',
    description: 'A sanctuary in the heart of Cyber City offering bespoke bridal, grooming packages, detoxifying spas, and VIP private suites.',
    address: 'DLF Cyber City, Phase 2, Sector 24',
    city: 'Gurugram',
    state: 'Haryana',
    zipCode: '122002',
    latitude: 28.4906,
    longitude: 77.0900,
    phone: '+91 124 456 7890',
    email: 'cybercity@rohitroyal.com',
    rating: 4.9,
    totalReviews: 115,
    images: [
      'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1634449571010-02389ed0f9b0?auto=format&fit=crop&w=800&q=80'
    ],
    bannerImage: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=1200&q=80',
    openingHours: '09:30 AM - 10:00 PM',
    openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    isActive: true,
    isApproved: true,
    shopAdminId: 'user-shop-1',
    createdAt: '2026-02-01T08:00:00Z',
  }
];

export const INITIAL_SERVICES: SalonService[] = [
  // Salon 1 Services
  {
    id: 'srv-1',
    salonId: 'salon-1',
    categoryId: 'cat-1',
    name: 'Royal Signature Haircut & Styling',
    description: 'Consultation with senior stylist, precision haircut, wash, steam, and tailored pomade styling.',
    price: 850,
    durationMinutes: 45,
    image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80',
    isActive: true,
  },
  {
    id: 'srv-2',
    salonId: 'salon-1',
    categoryId: 'cat-2',
    name: 'Imperial Beard Sculpt & Hot Towel Treatment',
    description: 'Razor sharp line work, beard conditioning, aromatic essential hot towel wrap, and oil massage.',
    price: 600,
    durationMinutes: 30,
    image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80',
    isActive: true,
  },
  {
    id: 'srv-3',
    salonId: 'salon-1',
    categoryId: 'cat-3',
    name: '24K Pure Gold Radiance Facial',
    description: 'Deep pore purification, diamond micro-exfoliation, 24-carat gold mask, and cooling jade roller therapy.',
    price: 2400,
    durationMinutes: 60,
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
    isActive: true,
  },
  {
    id: 'srv-4',
    salonId: 'salon-1',
    categoryId: 'cat-5',
    name: 'Aromatherapy Stress Relief Head & Neck Spa',
    description: 'Therapeutic warm almond and eucalyptus oil massage with pressure points stimulation.',
    price: 950,
    durationMinutes: 40,
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80',
    isActive: true,
  },
  {
    id: 'srv-5',
    salonId: 'salon-1',
    categoryId: 'cat-4',
    name: 'Keratin Protein Hair Restoration & Silk Gloss',
    description: 'Intense anti-frizz formula that coats every strand in rich keratin proteins, yielding lasting mirror shine.',
    price: 4500,
    durationMinutes: 90,
    image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=600&q=80',
    isActive: true,
  },

  // Salon 2 Services
  {
    id: 'srv-6',
    salonId: 'salon-2',
    categoryId: 'cat-1',
    name: 'Executive Fade & Textured Crop',
    description: 'Modern scissor and clipper blending tailored to personal facial symmetry.',
    price: 750,
    durationMinutes: 40,
    image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=600&q=80',
    isActive: true,
  },
  {
    id: 'srv-7',
    salonId: 'salon-2',
    categoryId: 'cat-3',
    name: 'Charcoal Charcoal Detox Deep Cleanse Facial',
    description: 'Removes stubborn blackheads, unblocks pores, and rebalances oily skin tones.',
    price: 1500,
    durationMinutes: 45,
    image: 'https://images.unsplash.com/photo-1512290900672-1f41753147ef?auto=format&fit=crop&w=600&q=80',
    isActive: true,
  },

  // Salon 3 Services
  {
    id: 'srv-8',
    salonId: 'salon-3',
    categoryId: 'cat-1',
    name: 'RohitRoyal Master Bespoke Grooming',
    description: 'The complete transformation package: haircut, beard artistry, scalp massage, and quick glow cleanup.',
    price: 1800,
    durationMinutes: 75,
    image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=600&q=80',
    isActive: true,
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-101',
    appointmentNumber: 'RR-2026-9011',
    salonId: 'salon-1',
    salonName: 'RohitRoyal Luxury Flagship Salon',
    salonAddress: 'Block A, Inner Circle, Connaught Place, New Delhi',
    salonPhone: '+91 11 4567 8900',
    userId: 'user-cust-1',
    customerName: 'Sonu Kumar',
    customerEmail: 'customer@rohitroyal.com',
    customerPhone: '+91 98765 43210',
    date: '2026-10-14',
    timeSlot: '11:00 AM',
    services: [
      { serviceId: 'srv-1', name: 'Royal Signature Haircut & Styling', price: 850, durationMinutes: 45 },
      { serviceId: 'srv-2', name: 'Imperial Beard Sculpt & Hot Towel Treatment', price: 600, durationMinutes: 30 }
    ],
    totalAmount: 1450,
    status: 'CONFIRMED',
    paymentStatus: 'PAID',
    paymentMethod: 'ONLINE_RAZORPAY',
    razorpayOrderId: 'order_RR98231A',
    razorpayPaymentId: 'pay_RR_983120K',
    specialNotes: 'Prefers scissors over clippers on top.',
    createdAt: '2026-10-13T10:15:00Z',
    updatedAt: '2026-10-13T10:16:30Z',
  },
  {
    id: 'apt-102',
    appointmentNumber: 'RR-2026-9012',
    salonId: 'salon-1',
    salonName: 'RohitRoyal Luxury Flagship Salon',
    salonAddress: 'Block A, Inner Circle, Connaught Place, New Delhi',
    salonPhone: '+91 11 4567 8900',
    userId: 'user-cust-1',
    customerName: 'Sonu Kumar',
    customerEmail: 'customer@rohitroyal.com',
    customerPhone: '+91 98765 43210',
    date: '2026-10-16',
    timeSlot: '03:00 PM',
    services: [
      { serviceId: 'srv-3', name: '24K Pure Gold Radiance Facial', price: 2400, durationMinutes: 60 }
    ],
    totalAmount: 2400,
    status: 'PENDING',
    paymentStatus: 'PENDING',
    paymentMethod: 'PAY_AT_SALON',
    createdAt: '2026-10-13T14:20:00Z',
    updatedAt: '2026-10-13T14:20:00Z',
  }
];

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'cmp-101',
    complaintNumber: 'CMP-2026-8801',
    appointmentId: 'apt-101',
    salonId: 'salon-1',
    salonName: 'RohitRoyal Luxury Flagship Salon',
    userId: 'user-cust-1',
    customerName: 'Sonu Kumar',
    customerEmail: 'customer@rohitroyal.com',
    customerPhone: '+91 98765 43210',
    subject: 'Request for stylist preference confirmation',
    description: 'I would like to ensure that Senior Stylist Vikram is assigned to my upcoming appointment on Oct 14.',
    status: 'OPEN',
    isEscalatedToSuperAdmin: false,
    responses: [
      {
        id: 'res-1',
        authorName: 'Rajesh Sharma (Shop Manager)',
        authorRole: 'SHOP_ADMIN',
        message: 'Hello Sonu, we have noted your stylist request. Senior Stylist Vikram has been allocated to your 11:00 AM slot. We look forward to hosting you!',
        createdAt: '2026-10-13T15:30:00Z'
      }
    ],
    createdAt: '2026-10-13T12:00:00Z',
    updatedAt: '2026-10-13T15:30:00Z'
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    appointmentId: 'apt-pre-1',
    salonId: 'salon-1',
    userId: 'user-cust-1',
    customerName: 'Sonu Kumar',
    rating: 5,
    comment: 'Exceptional service! The gold facial was rejuvenating and the atmosphere is genuinely royal. Recommended 100%.',
    createdAt: '2026-10-01T16:00:00Z'
  },
  {
    id: 'rev-2',
    appointmentId: 'apt-pre-2',
    salonId: 'salon-1',
    userId: 'user-cust-2',
    customerName: 'Aarav Malhotra',
    rating: 5,
    comment: 'The best hot towel beard sculpt in Delhi. Attention to detail is top notch.',
    createdAt: '2026-10-05T18:00:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    recipientId: 'user-cust-1',
    recipientRole: 'CUSTOMER',
    title: 'Appointment Confirmed',
    message: 'Your booking RR-2026-8812 at RohitRoyal Flagship Salon has been confirmed.',
    type: 'BOOKING',
    read: false,
    link: '/appointments',
    createdAt: '2026-10-14T09:00:00Z'
  },
  {
    id: 'notif-2',
    recipientId: 'user-cust-1',
    recipientRole: 'CUSTOMER',
    title: 'Payment Receipt Verified',
    message: 'Razorpay payment of ₹750 verified successfully. Ref: pay_rr_8812',
    type: 'PAYMENT',
    read: false,
    link: '/appointments',
    createdAt: '2026-10-14T09:05:00Z'
  },
  {
    id: 'notif-3',
    recipientId: 'user-shop-1',
    recipientRole: 'SHOP_ADMIN',
    title: 'New Booking Allocated',
    message: 'New appointment booked by Sonu Kumar for Precision Haircut & Style.',
    type: 'BOOKING',
    read: false,
    link: '/shop-admin/appointments',
    createdAt: '2026-10-14T09:00:00Z'
  },
  {
    id: 'notif-4',
    recipientId: 'user-super-1',
    recipientRole: 'SUPER_ADMIN',
    title: 'Platform Transaction Alert',
    message: 'Razorpay settlement of ₹2,500 recorded across RohitRoyal network.',
    type: 'PAYMENT',
    read: false,
    link: '/super-admin/finance',
    createdAt: '2026-10-14T08:30:00Z'
  }
];
