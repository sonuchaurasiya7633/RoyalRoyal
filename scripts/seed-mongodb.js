// ==============================================================================
// RRB SALON — COMPREHENSIVE MONGODB SEEDER SCRIPT
// Seeds Users, Salons, Services, Categories, Bookings, Reviews, Coupons & CMS Content
// ==============================================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://rrbrohitroyalbridge_db_user:TGOzKCGPiEdkGyGm@cluster0.9krbwqz.mongodb.net/rohitroyal_salon?retryWrites=true&w=majority';

async function seedDatabase() {
  console.log('🚀 Connecting to MongoDB Atlas cluster...');
  console.log('📍 Target Database: rohitroyal_salon');

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      bufferCommands: false,
    });
    console.log('✅ Connected to MongoDB Atlas successfully!\n');

    const db = mongoose.connection.db;

    // ─────────────────────────────────────────────────────────────────────────────
    // 1. SEED USERS COLLECTION
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('👤 Seeding Users Collection...');
    const usersCollection = db.collection('users');
    await usersCollection.deleteMany({});

    const salt = await bcrypt.genSalt(10);
    const masterAdminPassword = await bcrypt.hash('Admin@123', salt);
    const defaultPassword = await bcrypt.hash('Royal@123', salt);

    const usersToInsert = [
      {
        name: 'Rohit Royal Bridge (Master Admin)',
        email: 'rrbrohitroyalbridge@gmail.com',
        password: masterAdminPassword,
        phone: '+91 98765 43210',
        role: 'SUPER_ADMIN',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        isEmailVerified: true,
        isBlocked: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Rohit Sharma (Founder & Master Stylist)',
        email: 'rohit@rohitroyalsaloon.com',
        password: defaultPassword,
        phone: '+91 98765 43210',
        role: 'SUPER_ADMIN',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        isEmailVerified: true,
        isBlocked: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Vikram Singh (Senior Artisan Stylist)',
        email: 'vikram@rohitroyalsaloon.com',
        password: defaultPassword,
        phone: '+91 98111 22334',
        role: 'ADMIN',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        isEmailVerified: true,
        isBlocked: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Rahul Sharma (Grooming Specialist)',
        email: 'rahul@rohitroyalsaloon.com',
        password: defaultPassword,
        phone: '+91 99887 76655',
        role: 'STAFF',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        isEmailVerified: true,
        isBlocked: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Karan Mehra (Freelance Fade Specialist)',
        email: 'karan.fade@rohitroyal.com',
        password: defaultPassword,
        phone: '+91 98123 45678',
        role: 'SERVICE_PROVIDER',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80',
        isEmailVerified: true,
        isBlocked: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Aisha Kapoor (Bridal & Groom Artist)',
        email: 'aisha.makeup@rohitroyal.com',
        password: defaultPassword,
        phone: '+91 98989 12345',
        role: 'SERVICE_PROVIDER',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        isEmailVerified: true,
        isBlocked: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Sonu Kumar',
        email: 'customer@rohitroyal.com',
        password: defaultPassword,
        phone: '+91 98765 43210',
        role: 'CUSTOMER',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
        isEmailVerified: true,
        isBlocked: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Aarav Sharma',
        email: 'aarav.sharma@example.com',
        password: defaultPassword,
        phone: '+91 91234 56789',
        role: 'CUSTOMER',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
        isEmailVerified: true,
        isBlocked: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    await usersCollection.insertMany(usersToInsert);
    console.log(`✓ Inserted ${usersToInsert.length} Users.`);

    // ─────────────────────────────────────────────────────────────────────────────
    // 2. SEED CATEGORIES COLLECTION
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('🏷️ Seeding Categories Collection...');
    const categoriesCollection = db.collection('categories');
    await categoriesCollection.deleteMany({});

    const categoriesToInsert = [
      { name: 'Haircuts & Styling', slug: 'haircuts-styling', description: 'Architect-level precision fades, scissor work, and royal styling.', icon: 'Scissors', sortOrder: 1, isActive: true },
      { name: 'Beard Sculpting & Rituals', slug: 'beard-sculpting-rituals', description: 'Straight razor lining, hot towel infusions, and beard conditioning.', icon: 'Sparkles', sortOrder: 2, isActive: true },
      { name: 'Skin Therapy & Facials', slug: 'skin-therapy-facials', description: 'Deep pore detox, gold radiance mask, and cellular rejuvenation.', icon: 'Flame', sortOrder: 3, isActive: true },
      { name: 'Hair Spa & Keratin', slug: 'hair-spa-keratin', description: 'Intensive scalp recovery, K18 bond builder, and keratin infusions.', icon: 'Droplet', sortOrder: 4, isActive: true },
      { name: 'Head & Neck Massage', slug: 'head-neck-massage', description: 'De-stress pressure point therapy with royal ayurvedic botanicals.', icon: 'Award', sortOrder: 5, isActive: true },
    ];
    await categoriesCollection.insertMany(categoriesToInsert);
    console.log(`✓ Inserted ${categoriesToInsert.length} Categories.`);

    // ─────────────────────────────────────────────────────────────────────────────
    // 3. SEED SERVICES COLLECTION
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('✂️ Seeding Services Collection...');
    const servicesCollection = db.collection('services');
    await servicesCollection.deleteMany({});

    const servicesToInsert = [
      {
        name: 'Precision Haircut & Style',
        slug: 'precision-haircut-style',
        categoryId: 'cat-1',
        categoryName: 'Haircuts & Styling',
        description: 'An architect-level precision cut tailored to your face architecture. Includes shampoo + blow-dry + hand styling with premium K18 treatment.',
        price: 750,
        discountedPrice: 650,
        durationMinutes: 45,
        coverImage: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=600',
        isActive: true,
        capacityPerSlot: 2,
        sortOrder: 1
      },
      {
        name: 'Royal Razor Beard Sculpting',
        slug: 'royal-razor-beard-sculpting',
        categoryId: 'cat-2',
        categoryName: 'Beard Sculpting & Rituals',
        description: 'Surgical cheek line detailing, hot eucalyptus towel wrap, and botanical beard serum massage.',
        price: 550,
        discountedPrice: 450,
        durationMinutes: 30,
        coverImage: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=600',
        isActive: true,
        capacityPerSlot: 2,
        sortOrder: 2
      },
      {
        name: 'Volcanic Charcoal Detox Facial',
        slug: 'volcanic-charcoal-detox-facial',
        categoryId: 'cat-3',
        categoryName: 'Skin Therapy & Facials',
        description: 'Deep pore vacuuming, activated charcoal micro-scrub, cold jade roller lymphatic drainage.',
        price: 1450,
        discountedPrice: 1250,
        durationMinutes: 50,
        coverImage: 'https://images.unsplash.com/photo-1512290900672-1f41b3a588b3?auto=format&fit=crop&q=80&w=600',
        isActive: true,
        capacityPerSlot: 2,
        sortOrder: 3
      },
      {
        name: 'Moroccan Argan Hair Spa',
        slug: 'moroccan-argan-hair-spa',
        categoryId: 'cat-4',
        categoryName: 'Hair Spa & Keratin',
        description: 'Deep hydration mask with steamed argan oil, ozone mist therapy, and scalp pressure point relief.',
        price: 1850,
        discountedPrice: 1600,
        durationMinutes: 60,
        coverImage: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=600',
        isActive: true,
        capacityPerSlot: 2,
        sortOrder: 4
      },
      {
        name: 'Regal Head & Neck Acupressure',
        slug: 'regal-head-neck-acupressure',
        categoryId: 'cat-5',
        categoryName: 'Head & Neck Massage',
        description: 'Stress-releasing cranial acupressure using warm almond and camphor botanical infusion.',
        price: 650,
        discountedPrice: 550,
        durationMinutes: 25,
        coverImage: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=600',
        isActive: true,
        capacityPerSlot: 2,
        sortOrder: 5
      }
    ];
    await servicesCollection.insertMany(servicesToInsert);
    console.log(`✓ Inserted ${servicesToInsert.length} Services.`);

    // ─────────────────────────────────────────────────────────────────────────────
    // 4. SEED SALONS COLLECTION
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('🏛️ Seeding Salons Collection...');
    const salonsCollection = db.collection('salons');
    await salonsCollection.deleteMany({});

    const salonsToInsert = [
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
        rating: 4.95,
        totalReviews: 284,
        bannerImage: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1200&q=80',
        openingHours: '09:00 AM - 09:30 PM',
        openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        isActive: true,
        isApproved: true,
        shopAdminId: 'user-super-1',
        createdAt: new Date().toISOString()
      },
      {
        id: 'salon-2',
        name: 'RohitRoyal Executive Lounge — South Ex',
        slug: 'rohitroyal-executive-lounge-south-ex',
        tagline: 'Fast Precision for Modern Leaders',
        description: 'Tailored for entrepreneurs, executives, and modern leaders who demand precision grooming without the wait.',
        address: 'E-14, Main Ring Road, South Extension II',
        city: 'New Delhi',
        state: 'Delhi',
        zipCode: '110049',
        latitude: 28.5684,
        longitude: 77.2215,
        phone: '+91 11 4100 2345',
        email: 'southex@rohitroyal.com',
        rating: 4.88,
        totalReviews: 196,
        bannerImage: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=1200&q=80',
        openingHours: '08:30 AM - 09:00 PM',
        openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        isActive: true,
        isApproved: true,
        shopAdminId: 'user-shop-1',
        createdAt: new Date().toISOString()
      }
    ];
    await salonsCollection.insertMany(salonsToInsert);
    console.log(`✓ Inserted ${salonsToInsert.length} Salons.`);

    // ─────────────────────────────────────────────────────────────────────────────
    // 5. SEED BOOKINGS / APPOINTMENTS COLLECTION
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('📅 Seeding Bookings Collection...');
    const bookingsCollection = db.collection('bookings');
    await bookingsCollection.deleteMany({});

    const todayStr = new Date().toISOString().split('T')[0];
    const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const bookingsToInsert = [
      {
        bookingReference: 'RR-2026-8812',
        userId: 'user-cust-1',
        customerName: 'Sonu Kumar',
        customerEmail: 'customer@rohitroyal.com',
        customerPhone: '+91 98765 43210',
        salonId: 'salon-1',
        salonName: 'RohitRoyal Luxury Flagship Salon',
        salonAddress: 'Block A, Inner Circle, Connaught Place, New Delhi',
        scheduledDate: todayStr,
        timeSlot: '11:00 AM',
        services: [
          { serviceId: 'srv-1', name: 'Precision Haircut & Style', price: 750, durationMinutes: 45 },
          { serviceId: 'srv-2', name: 'Royal Razor Beard Sculpting', price: 550, durationMinutes: 30 }
        ],
        totalAmount: 1300,
        tokenAmount: 200,
        balanceDue: 1100,
        extendedMinutes: 0,
        isViewedByAdmin: false,
        paymentMethod: 'TOKEN_ADVANCE',
        paymentStatus: 'PARTIALLY_PAID',
        bookingStatus: 'CONFIRMED',
        razorpayPaymentId: 'pay_token_demo_98231',
        customerNotes: 'Skin fade taper on sides, scissor cut on top',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        bookingReference: 'RR-2026-9214',
        userId: 'user-cust-2',
        customerName: 'Aarav Sharma',
        customerEmail: 'aarav.sharma@example.com',
        customerPhone: '+91 91234 56789',
        salonId: 'salon-1',
        salonName: 'RohitRoyal Luxury Flagship Salon',
        salonAddress: 'Block A, Inner Circle, Connaught Place, New Delhi',
        scheduledDate: tomorrowStr,
        timeSlot: '03:00 PM',
        services: [
          { serviceId: 'srv-3', name: 'Volcanic Charcoal Detox Facial', price: 1450, durationMinutes: 50 }
        ],
        totalAmount: 1450,
        tokenAmount: 0,
        balanceDue: 0,
        extendedMinutes: 0,
        isViewedByAdmin: true,
        paymentMethod: 'ONLINE_RAZORPAY',
        paymentStatus: 'PAID',
        bookingStatus: 'CONFIRMED',
        razorpayPaymentId: 'pay_full_demo_55123',
        customerNotes: 'Please arrange warm mint tea on arrival',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    await bookingsCollection.insertMany(bookingsToInsert);
    console.log(`✓ Inserted ${bookingsToInsert.length} Sample Bookings.`);

    // ─────────────────────────────────────────────────────────────────────────────
    // 6. SEED COUPONS & REVIEWS
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('🎟️ Seeding Coupons & Reviews Collection...');
    const couponsCollection = db.collection('coupons');
    await couponsCollection.deleteMany({});
    const couponsToInsert = [
      { code: 'ROYAL10', discountType: 'PERCENT', discountValue: 10, minOrderAmount: 500, maxDiscountAmount: 300, validUntil: new Date('2027-12-31'), isActive: true },
      { code: 'VIP20', discountType: 'PERCENT', discountValue: 20, minOrderAmount: 1000, maxDiscountAmount: 500, validUntil: new Date('2027-12-31'), isActive: true },
      { code: 'TOKENFREE', discountType: 'FLAT', discountValue: 200, minOrderAmount: 700, maxDiscountAmount: 200, validUntil: new Date('2027-12-31'), isActive: true },
    ];
    await couponsCollection.insertMany(couponsToInsert);

    const reviewsCollection = db.collection('reviews');
    await reviewsCollection.deleteMany({});
    const reviewsToInsert = [
      { salonId: 'salon-1', customerName: 'Kabir Singhania', rating: 5, comment: 'Exceptional craft. Master Rohit gave me the sharpest skin taper in Delhi. The cold towel mint wrap is pure luxury.', createdAt: new Date() },
      { salonId: 'salon-1', customerName: 'Dr. Rohan Mehra', rating: 5, comment: 'Impeccable hygiene and private VIP suite experience. Truly regal.', createdAt: new Date() },
      { salonId: 'salon-2', customerName: 'Aditya Roy', rating: 4.8, comment: 'Very punctual and top-notch razor beard sculpting. Highly recommended.', createdAt: new Date() }
    ];
    await reviewsCollection.insertMany(reviewsToInsert);
    console.log(`✓ Inserted ${couponsToInsert.length} Coupons & ${reviewsToInsert.length} Reviews.`);

    // ─────────────────────────────────────────────────────────────────────────────
    // 7. SEED CMS CONTENT COLLECTION (Dynamic Pages & Content)
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('🌐 Seeding CMS Content (Dynamic Pages & Settings)...');
    const cmsContentCollection = db.collection('cmscontents');
    await cmsContentCollection.deleteMany({});

    const cmsItems = [
      {
        key: 'rr_cms_site',
        value: {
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
          workingHours: 'Mon–Sun: 09:00 AM – 09:30 PM',
          metaTitle: 'RohitRoyal Saloon | Your Style. Your Identity.',
          metaDescription: 'Modern luxury men\'s grooming and contemporary barber shop. Bespoke haircuts, beard sculpting, hair wash, and VIP suite appointments.',
          announcementBarText: '✨ Book Online & Get 10% Off Your First Visit — Limited Slots!',
          announcementBarEnabled: true,
          updatedAt: new Date().toISOString()
        },
        updatedAt: new Date()
      },
      {
        key: 'rr_cms_heroes',
        value: [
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
            updatedAt: new Date().toISOString()
          }
        ],
        updatedAt: new Date()
      },
      {
        key: 'rr_cms_services',
        value: [
          {
            id: 'cms-srv-1',
            name: 'Precision Haircut & Style',
            categoryId: 'cat-1',
            description: 'An architect-level precision cut tailored to your face architecture. Includes shampoo + blow-dry + hand styling.',
            price: 750,
            durationMinutes: 45,
            coverImage: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=600',
            status: 'published',
            sortOrder: 1
          },
          {
            id: 'cms-srv-2',
            name: 'Royal Razor Beard Sculpting',
            categoryId: 'cat-2',
            description: 'Surgical cheek line detailing, hot eucalyptus towel wrap, and botanical beard serum massage.',
            price: 550,
            durationMinutes: 30,
            coverImage: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=600',
            status: 'published',
            sortOrder: 2
          },
          {
            id: 'cms-srv-3',
            name: 'Volcanic Charcoal Detox Facial',
            categoryId: 'cat-3',
            description: 'Deep pore vacuuming, activated charcoal micro-scrub, cold jade roller lymphatic drainage.',
            price: 1450,
            durationMinutes: 50,
            coverImage: 'https://images.unsplash.com/photo-1512290900672-1f41b3a588b3?auto=format&fit=crop&q=80&w=600',
            status: 'published',
            sortOrder: 3
          }
        ],
        updatedAt: new Date()
      },
      {
        key: 'rr_cms_gallery',
        value: [
          {
            id: 'gal-1',
            title: 'Modern Textured Skin Taper',
            category: 'Classic Fades',
            imageUrl: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&q=80&w=600',
            description: 'Square face • Sea salt spray texturizer • ₹750',
            type: 'portfolio',
            status: 'published',
            tags: ['Classic Fades', 'Oval'],
            sortOrder: 1
          },
          {
            id: 'gal-2',
            title: 'Royal Razor Beard Line & Blend',
            category: 'Beard Sculpting',
            imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600',
            description: 'Angular jawline • Organic Sandalwood Beard Balm • ₹550',
            type: 'portfolio',
            status: 'published',
            tags: ['Beard Sculpting', 'Square'],
            sortOrder: 2
          },
          {
            id: 'gal-3',
            title: 'Low Drop Fade + Scissor Top',
            category: 'Executive Cuts',
            imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600',
            description: 'Round / Heart • Matte styling clay • ₹850',
            type: 'portfolio',
            status: 'published',
            tags: ['Executive Cuts', 'Heart'],
            sortOrder: 3
          }
        ],
        updatedAt: new Date()
      },
      {
        key: 'rr_cms_staff',
        value: [
          {
            id: 'stf_01',
            name: 'Rohit Sharma',
            designation: 'Founder & Master Stylist',
            specialization: 'Classic Fades, Razor Beard Sculpting, Luxury Styling',
            phone: '+91 98765 43210',
            email: 'rohit@rohitroyalsaloon.com',
            commissionRate: 30,
            workingHours: '10:00 AM - 08:00 PM',
            experienceYears: 12,
            rating: 4.95,
            status: 'ACTIVE',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
          },
          {
            id: 'stf_02',
            name: 'Vikram Singh',
            designation: 'Senior Artisan Stylist',
            specialization: 'Skin Fades, Hot Towel Treatments, Hair Spa',
            phone: '+91 98111 22334',
            email: 'vikram@rohitroyalsaloon.com',
            commissionRate: 25,
            workingHours: '09:00 AM - 06:00 PM',
            experienceYears: 8,
            rating: 4.88,
            status: 'ACTIVE',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
          },
          {
            id: 'stf_03',
            name: 'Rahul Sharma',
            designation: 'Men Grooming Specialist',
            specialization: 'Beard Trimming, Charcoal Facials, Modern Tapers',
            phone: '+91 99887 76655',
            email: 'rahul@rohitroyalsaloon.com',
            commissionRate: 20,
            workingHours: '12:00 PM - 09:00 PM',
            experienceYears: 5,
            rating: 4.82,
            status: 'ACTIVE',
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200'
          }
        ],
        updatedAt: new Date()
      },
      {
        key: 'rr_freelancer_profiles',
        value: [
          {
            id: 'flp_01',
            userId: 'usr_fl1',
            applicationId: 'fla_01',
            name: 'Karan Mehra',
            profession: 'Celebrity Barber & Fade Specialist',
            bio: '10+ years styling for fashion runway models and high-profile clients in Mumbai and Delhi.',
            city: 'Delhi NCR',
            ratePerDay: 4500,
            commissionRate: 25,
            rating: 4.96,
            totalBookings: 142,
            isActive: true,
            avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200'
          },
          {
            id: 'flp_02',
            userId: 'usr_fl2',
            applicationId: 'fla_02',
            name: 'Aisha Kapoor',
            profession: 'Bridal & Groom Makeup Artist',
            bio: 'Specialist in luxury royal groom prep, skin glass treatments and HD airbrush hair artistry.',
            city: 'Delhi NCR',
            ratePerDay: 6000,
            commissionRate: 30,
            rating: 4.91,
            totalBookings: 88,
            isActive: true,
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
          },
          {
            id: 'flp_03',
            userId: 'usr_fl3',
            applicationId: 'fla_03',
            name: 'Dev Malik',
            profession: 'Modern Beard Sculptor & Tattoo Stylist',
            bio: 'Modern razor fade artist with sharp geometry sculpting expertise.',
            city: 'Noida',
            ratePerDay: 3500,
            commissionRate: 20,
            rating: 4.85,
            totalBookings: 64,
            isActive: false,
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
          }
        ],
        updatedAt: new Date()
      },
      {
        key: 'rr_cms_testimonials',
        value: [
          {
            id: 'test-1',
            clientName: 'Arjun Singhania',
            clientRole: 'Managing Director, Tech Ventures',
            comment: 'RohitRoyal is in a league of its own. The precision fade and eucalyptus hot towel massage are unmatched in the capital.',
            rating: 5,
            status: 'published',
            sortOrder: 1
          },
          {
            id: 'test-2',
            clientName: 'Devrat Khurana',
            clientRole: 'Architect & Designer',
            comment: 'Editorial aesthetics with vintage barber hospitality. The live booking countdown and VIP suite treatment make it effortless.',
            rating: 5,
            status: 'published',
            sortOrder: 2
          }
        ],
        updatedAt: new Date()
      },
      {
        key: 'rr_cms_faqs',
        value: [
          {
            id: 'faq-1',
            question: 'How does the Token Advance Payment work?',
            answer: 'You pay a small token fee (e.g. ₹200) online via Razorpay to instantly lock your barber chair. The remaining balance is paid at the salon desk after your service is completed.',
            status: 'published',
            sortOrder: 1
          },
          {
            id: 'faq-2',
            question: 'Can I pay 100% online in advance?',
            answer: 'Yes! Select "Full Online Payment" to pay 100% cashless through Razorpay (UPI, Google Pay, Credit/Debit Cards, NetBanking).',
            status: 'published',
            sortOrder: 2
          },
          {
            id: 'faq-3',
            question: 'What if I need to extend my appointment time?',
            answer: 'Our master stylists have the permission in the CMS to grant +15 or +30 minutes extensions if your grooming needs extra attention.',
            status: 'published',
            sortOrder: 3
          }
        ],
        updatedAt: new Date()
      }
    ];

    const cmsItemsWithData = cmsItems.map(item => ({
      ...item,
      data: item.data !== undefined ? item.data : item.value,
      value: item.value !== undefined ? item.value : item.data,
    }));
    await cmsContentCollection.insertMany(cmsItemsWithData);
    console.log(`✓ Inserted ${cmsItems.length} CMS Content Configurations.`);

    // ─────────────────────────────────────────────────────────────────────────────
    // 8. FINAL SUMMARY REPORT
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('\n======================================================');
    console.log('🎉 MONGODB ATLAS SEEDING COMPLETED SUCCESSFULLY!');
    console.log('======================================================');
    
    const collections = await db.listCollections().toArray();
    for (const col of collections) {
      const count = await db.collection(col.name).countDocuments();
      console.log(`📦 Collection: "${col.name.padEnd(16)}" -> ${count} documents`);
    }

    console.log('\n✨ Database is fully hydrated and ready for production!');
    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error('❌ MongoDB Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();
