'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { useCMS } from '@/context/CMSContext';
import { useRitualCart } from '@/context/RitualCartContext';
import { useToast } from '@/context/ToastContext';
import { formatCurrencyINR, TIME_SLOTS } from '@/lib/utils';
import { launchRazorpayCheckout } from '@/lib/razorpay';
import HypotrochoidAnimation from '@/components/HypotrochoidAnimation';
import {
  Scissors, Sparkles, Shield, Clock, Star, Award, CheckCircle2,
  Calendar, Phone, MapPin, ArrowUpRight, MessageCircle, ArrowRight,
  Droplet, Palette, Check, Flame, ChevronRight, Play, Eye, Plus,
  Minus, RefreshCw, Zap, Sliders, ChevronDown, ChevronUp, UserCheck,
  Briefcase
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { salons, createAppointment, currentUser, loginWithGoogleFirebase, loginCustomer, appointments } = useApp();
  const { site, heroes, cmsServices, gallery, testimonials: cmsTestimonials, faqs: cmsFaqs, freelancerProfiles } = useCMS();
  const ritualCart = useRitualCart();
  const toast = useToast();
  const activeHero = heroes.find(h => h.status === 'published') || heroes[0];
  const primarySalon = salons[0];

  // 1. Hero Canvas Interactive State
  const [heroArms, setHeroArms] = useState<number>(4);
  const [heroSpeed, setHeroSpeed] = useState<number>(0.016);
  const [heroRatio, setHeroRatio] = useState<number>(-3);

  // 2. Interactive Multi-Select Ritual Builder State
  const [selectedRitualIds, setSelectedRitualIds] = useState<string[]>(['srv-haircut']);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  // 3. Interactive Lookbook Tab State
  const [activeLookIndex, setActiveLookIndex] = useState<number>(0);

  // 4. Interactive FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Sync dynamic title from CMS site settings
  useEffect(() => {
    if (site?.metaTitle) {
      document.title = site.metaTitle;
    }
  }, [site?.metaTitle]);

  // 5. Booking Form State (Streamlined: Pay After Service vs Pay Online)
  const [selectedService, setSelectedService] = useState('Precision Haircut & Style');
  const [servicePrice, setServicePrice] = useState(750);
  const [date, setDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [time, setTime] = useState('11:00 AM');
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [notes, setNotes] = useState('');
  const [paymentOption, setPaymentOption] = useState<'PAY_AT_SALON' | 'ONLINE_RAZORPAY'>('PAY_AT_SALON');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isBookingLoading, setIsBookingLoading] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<any>(null);

  // Booked slots check for slot collision prevention
  const bookedSlotsOnDate = appointments
    .filter(apt => apt.date === date && ['PENDING', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS'].includes(apt.status))
    .map(apt => apt.timeSlot);

  const modernServices = [
    {
      id: 'srv-haircut',
      title: 'Precision Haircut & Style',
      category: 'HAIRCUT',
      tag: 'Most Popular',
      price: 750,
      durationMinutes: 45,
      desc: 'Bespoke cranial consultation, precision shear architecture, razor-clean fade, wash and pomade styling.',
      image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'srv-beard',
      title: 'Beard Sculpting & Hot Towel',
      category: 'BEARD ARTISTRY',
      tag: 'Signature',
      price: 550,
      durationMinutes: 35,
      desc: 'Surgical straight-razor lineup, warm essential oil infusion, hot towel treatment, and deep conditioning finish.',
      image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'srv-wash',
      title: 'Detoxifying Scalp Spa',
      category: 'REJUVENATION',
      price: 450,
      durationMinutes: 30,
      desc: 'Tea tree & mint exfoliating cleanse, deep acupressure head massage, and cold revitalizing rinse.',
      image: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'srv-color',
      title: 'Hair Colour & Matte Blending',
      category: 'COLOUR',
      price: 1800,
      durationMinutes: 60,
      desc: 'Ammonia-free organic grey blending, dimensional texturizing, and silk protein gloss coat.',
      image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'srv-facial',
      title: '24K Gold Charcoal Cleanup',
      category: 'SKIN SPA',
      price: 1600,
      durationMinutes: 45,
      desc: 'Deep micro-pore purification, blackhead elimination, 24K gold radiance mask, and jade roller therapy.',
      image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'srv-grooming',
      title: 'The Royal Executive Ritual',
      category: 'PREMIUM VIP',
      tag: 'All-Inclusive',
      price: 2500,
      durationMinutes: 90,
      desc: 'Full bespoke haircut, imperial beard sculpting, scalp detox, 24K radiance cleanup and complimentary espresso.',
      image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80',
    },
  ];

  // Lookbook Styles
  const lookbookStyles = [
    {
      title: 'Modern Textured Crop Fade',
      category: 'Trendsetter Signature',
      faceShape: 'Oval, Square & High Cheekbones',
      maintenance: 'Every 2 to 3 Weeks',
      stylingTip: 'Matte sea-salt spray & feather clay finish for effortless natural movement.',
      image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=80',
      price: 750,
      serviceTitle: 'Precision Haircut & Style',
    },
    {
      title: 'Imperial Beard & Straight-Razor Edge',
      category: 'Cranial Architecture',
      faceShape: 'Round, Diamond & Defined Jawline',
      maintenance: 'Every 10 to 14 Days',
      stylingTip: 'Warm sandalwood beard balm with boar-bristle brush alignment.',
      image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80',
      price: 550,
      serviceTitle: 'Beard Sculpting & Hot Towel',
    },
    {
      title: 'Executive Skin Taper & Side Part',
      category: 'Gentleman Classic',
      faceShape: 'All Classic Cranial Profiles',
      maintenance: 'Every 3 Weeks',
      stylingTip: 'High-shine water-based pomade styled with wide-tooth tortoiseshell comb.',
      image: 'https://images.unsplash.com/photo-1634449571010-02389ed0f9b0?auto=format&fit=crop&w=900&q=80',
      price: 750,
      serviceTitle: 'Precision Haircut & Style',
    },
    {
      title: '24K Radiance Skin Detox & Head Spa',
      category: 'Executive VIP Glow',
      faceShape: 'Universal Grooming Therapy',
      maintenance: 'Monthly Ritual',
      stylingTip: 'Ultrasonic micro-pore extraction followed by organic aloe mist.',
      image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
      price: 1600,
      serviceTitle: '24K Gold Charcoal Cleanup',
    },
  ];

  // FAQ Items
  const faqItems = [
    {
      question: 'Do I need to wait in a queue or are time slots locked?',
      answer: 'At RohitRoyal, we guarantee a strict Zero Overlapping policy. Your chosen slot is exclusively reserved in a private suite with dedicated master barbers. You step directly into your chair upon arrival.',
    },
    {
      question: 'How does the hospital-grade sterilization protocol work?',
      answer: 'All razor blades are single-use sealed medical instruments unsealed in your presence. Metal shears, combs, and clippers undergo 3-tier autoclave UV heat treatment between sessions.',
    },
    {
      question: 'Can I pay online with Razorpay/UPI or pay at the salon desk?',
      answer: 'Both options are supported. You can pay securely online via 256-bit encrypted Razorpay (Cards, UPI, Netbanking) or choose "Pay At Salon Desk" on the day of your appointment.',
    },
    {
      question: 'Can I customize a package with multiple treatments?',
      answer: 'Yes! Use our interactive Ritual Builder on this page to combine haircuts, beard sculpting, scalp detox, and skin spa treatments into a single streamlined session.',
    },
    {
      question: 'What is your cancellation and rescheduling policy?',
      answer: 'You can reschedule or cancel appointments anytime with zero penalty up to 2 hours prior to your scheduled slot directly from your client profile.',
    },
  ];

  const pillars = [
    {
      icon: Scissors,
      title: 'Master Certified Craftsmen',
      desc: 'Stylists undergo 200+ hours of cranial contouring & straight-razor craftsmanship to guarantee exact symmetry.',
    },
    {
      icon: Sparkles,
      title: 'Pure Organic Formulations',
      desc: 'Zero harmful sulfates or ammonia. Imported European clays, botanical tea tree oils, and pure argan butters.',
    },
    {
      icon: Shield,
      title: 'Hospital-Grade UV Sterilization',
      desc: 'Single-use sealed surgical blades, autoclave razor sterilization, and sanitized Italian leather suites.',
    },
    {
      icon: Clock,
      title: 'Zero Overlapping Guarantee',
      desc: 'Dedicated private suites locked exclusively for you. No waiting lines, no interruptions, purely personalized.',
    },
  ];

  const testimonials = [
    {
      name: 'Kabir Singhania',
      role: 'Creative Director',
      rating: 5,
      comment: 'Hands down the finest men’s grooming sanctuary in Delhi. The precision fade and beard hot towel massage are unmatched. Truly regal.',
    },
    {
      name: 'Vikramaditya Roy',
      role: 'Investment Banker',
      rating: 5,
      comment: 'The ambiance, punctuality and sterile attention to detail set RohitRoyal in a league of its own. My go-to grooming destination every 2 weeks.',
    },
    {
      name: 'Rohan Mehra',
      role: 'Architect & Designer',
      rating: 5,
      comment: 'Editorial aesthetics with vintage barber hospitality. Booking on WhatsApp was effortless, and the styling was executed to perfection.',
    },
  ];

  const activeTestimonials = cmsTestimonials.filter(t => t.status === 'published');
  const displayTestimonials = activeTestimonials.length > 0
    ? activeTestimonials.map(t => ({
        name: t.customerName,
        role: t.serviceReceived || 'Verified Guest',
        rating: t.rating,
        comment: t.review,
      }))
    : testimonials;

    const activeFaqs = cmsFaqs.filter(f => f.status === 'published');
  const displayFaqs = activeFaqs.length > 0
    ? activeFaqs.map(f => ({
        question: f.question,
        answer: f.answer,
      }))
    : faqItems;

  // Dynamic Published Services from MongoDB / CMS
  const publishedCmsServices = cmsServices.filter(s => s.status === 'published');
  const activeServices = publishedCmsServices.length > 0
    ? publishedCmsServices.map(s => ({
        id: s.id,
        title: s.name,
        category: (s.categoryName || s.categoryId || 'HAIRCUT').toUpperCase(),
        tag: s.isPopular ? 'Most Popular' : s.isTrending ? 'Trending' : undefined,
        price: s.price,
        durationMinutes: s.durationMinutes,
        desc: s.description,
        image: s.imageUrl || 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80',
      }))
    : modernServices;

  // Dynamic Published Gallery / Lookbook from MongoDB / CMS
  const publishedGallery = gallery.filter(g => g.status === 'published');
  const activeLookbook = publishedGallery.length > 0
    ? publishedGallery.map(g => ({
        title: g.title,
        category: g.category || 'Curated Signature',
        faceShape: g.faceShape || 'Universal Fit',
        maintenance: g.maintenance || 'Every 2 to 3 Weeks',
        stylingTip: g.stylingTip || 'Precision shear architecture.',
        image: g.imageUrl || 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=80',
        price: g.price || 750,
        serviceTitle: g.serviceTitle || g.title,
      }))
    : lookbookStyles;

  // Ritual Builder calculation - Powered by global persistent RitualCartContext
  const totalRitualPrice = ritualCart.totalPrice > 0 ? ritualCart.totalPrice : 750;
  const totalRitualMinutes = ritualCart.totalMinutes > 0 ? ritualCart.totalMinutes : 45;

  const transferRitualToBooking = () => {
    if (ritualCart.itemCount === 0) {
      toast.validation('No services in Ritual', 'Please add at least one service to your custom ritual.');
      return;
    }
    const combinedTitles = ritualCart.items.map(s => s.title).join(' + ');
    setSelectedService(combinedTitles);
    setServicePrice(ritualCart.totalPrice);
    const element = document.getElementById('booking');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    toast.success(
      'Custom Ritual Loaded!',
      `${ritualCart.itemCount} services totaling ${formatCurrencyINR(ritualCart.totalPrice)} ready to reserve.`
    );
  };

  const executeBooking = async () => {
    setIsBookingLoading(true);
    const currentTotal = ritualCart.itemCount > 0 ? ritualCart.totalPrice : servicePrice;
    const currentServiceName = ritualCart.itemCount > 0
      ? ritualCart.items.map(i => i.title).join(' + ')
      : selectedService;

    const bookedServices = ritualCart.itemCount > 0
      ? ritualCart.items.map(i => ({
          serviceId: i.id,
          name: i.title,
          price: i.price,
          durationMinutes: i.durationMinutes || 45
        }))
      : [{
          serviceId: 'srv-selected',
          name: selectedService,
          price: servicePrice,
          durationMinutes: 45
        }];

    // Conflict prevention: check if slot is already reserved
    const isConflict = appointments.some(
      apt => apt.date === date && apt.timeSlot === time && ['PENDING', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS'].includes(apt.status)
    );
    if (isConflict) {
      setIsBookingLoading(false);
      toast.error('Slot Unavailable', `${time} on ${date} has just been reserved. Please pick another open slot.`);
      return;
    }

    if (paymentOption === 'PAY_AT_SALON') {
      // 1. Pay After Service (Confirm immediately with zero upfront payment)
      try {
        const newApt = createAppointment({
          salonId: primarySalon.id,
          salonName: primarySalon.name,
          salonAddress: primarySalon.address,
          salonPhone: primarySalon.phone,
          userId: currentUser?.id || 'guest-user',
          customerName: name,
          customerEmail: currentUser?.email || 'guest@rohitroyal.com',
          customerPhone: phone,
          date,
          timeSlot: time,
          services: bookedServices,
          totalAmount: currentTotal,
          balanceDue: currentTotal,
          status: 'PENDING',
          paymentStatus: 'PENDING',
          paymentMethod: 'PAY_AT_SALON',
          specialNotes: notes
        });

        // Clear cart
        ritualCart.clearCart();

        // Sync to MongoDB backend API
        fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerName: name,
            customerEmail: currentUser?.email || 'guest@rohitroyal.com',
            customerPhone: phone,
            serviceName: currentServiceName,
            price: currentTotal,
            date,
            time,
            stylist: 'Rohit Sharma (Master Artisan)',
            paymentMethod: 'PAY_AT_SALON',
            paymentStatus: 'PENDING',
            status: 'PENDING',
            customerNotes: notes || ''
          })
        }).catch(() => {});

        setIsBookingLoading(false);
        setBookingConfirmed(newApt);
        toast.success(
          'Booking Request Submitted!',
          `Booking ${newApt.appointmentNumber} submitted. Awaiting salon confirmation. Pay ${formatCurrencyINR(currentTotal)} after your service at the salon desk.`
        );
        setTimeout(() => {
          router.push(`/booking-confirmation?ref=${newApt.appointmentNumber}`);
        }, 1500);
      } catch (err) {
        setIsBookingLoading(false);
        toast.error('Booking Error', 'Could not complete your reservation. Please try again.');
      }
    } else {
      // 2. Pay Online (100% digital payment via Razorpay)
      try {
        const tempBookingRef = `RR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        await launchRazorpayCheckout({
          amount: currentTotal,
          serviceIds: bookedServices.map(s => s.serviceId),
          bookingReference: tempBookingRef,
          customerName: name,
          customerEmail: currentUser?.email || 'guest@rohitroyal.com',
          customerPhone: phone,
          salonName: primarySalon.name,
          servicesDescription: `${currentServiceName} (100% Online Payment)`,
          onSuccess: (paymentDetails) => {
            const newApt = createAppointment({
              salonId: primarySalon.id,
              salonName: primarySalon.name,
              salonAddress: primarySalon.address,
              salonPhone: primarySalon.phone,
              userId: currentUser?.id || 'guest-user',
              customerName: name,
              customerEmail: currentUser?.email || 'guest@rohitroyal.com',
              customerPhone: phone,
              date,
              timeSlot: time,
              services: bookedServices,
              totalAmount: currentTotal,
              balanceDue: 0,
              status: 'PENDING',
              paymentStatus: 'PAID',
              paymentMethod: 'ONLINE_RAZORPAY',
              razorpayOrderId: paymentDetails.razorpayOrderId,
              razorpayPaymentId: paymentDetails.razorpayPaymentId,
              specialNotes: notes
            });

            ritualCart.clearCart();

            fetch('/api/bookings', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                customerName: name,
                customerEmail: currentUser?.email || 'guest@rohitroyal.com',
                customerPhone: phone,
                serviceName: currentServiceName,
                price: currentTotal,
                date,
                time,
                stylist: 'Rohit Sharma (Master Artisan)',
                paymentMethod: 'ONLINE_RAZORPAY',
                paymentStatus: 'PAID',
                status: 'PENDING',
                customerNotes: notes || ''
              })
            }).catch(() => {});

            setIsBookingLoading(false);
            setBookingConfirmed(newApt);
            toast.success(
              'Payment Received — Awaiting Confirmation',
              `Booking ${newApt.appointmentNumber} secured with 100% online payment. Awaiting salon confirmation.`
            );
            setTimeout(() => {
              router.push(`/booking-confirmation?ref=${newApt.appointmentNumber}`);
            }, 1500);
          },
          onFailure: (err) => {
            setIsBookingLoading(false);
            if (err?.message === 'PAYMENT_DISMISSED') {
              toast.error('Payment Cancelled', 'Your cart and booking details have been preserved. You can retry paying online or choose Pay After Service.');
            } else {
              toast.error('Payment Interrupted', err?.message || 'Razorpay checkout encountered an issue. Your cart is preserved.');
            }
          }
        });
      } catch (err: any) {
        setIsBookingLoading(false);
        toast.error('Gateway Error', 'Could not start Razorpay gateway. Please try again.');
      }
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      toast.validation('Required Fields', 'Please enter your Full Name and Mobile Number.');
      return;
    }
    if (bookedSlotsOnDate.includes(time)) {
      toast.error('Slot Reserved', `${time} on ${date} is already booked. Please choose an available slot.`);
      return;
    }
    executeBooking();
  };

  // Filtered Services for Gallery/Menu
  const filteredServices = activeCategory === 'ALL'
    ? activeServices
    : activeServices.filter(s => s.category.toLowerCase().includes(activeCategory.toLowerCase()));

  return (
    <div className="relative w-full overflow-x-hidden">

      {/* Ambient background glows in Raspberry (#C2185B) & Pale Sky (#E0F2FE) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-20 left-0 sm:left-10 w-[260px] sm:w-[420px] lg:w-[550px] h-[260px] sm:h-[420px] lg:h-[550px] bg-[#E0F2FE]/10 rounded-full blur-[90px] sm:blur-[140px] animate-palesky-glow" />
        <div className="absolute top-96 right-0 sm:right-10 w-[280px] sm:w-[450px] lg:w-[600px] h-[280px] sm:h-[450px] lg:h-[600px] bg-[#C2185B]/15 rounded-full blur-[100px] sm:blur-[160px] animate-raspberry-glow" />
      </div>

      {/* =========================================================
          1. HERO SECTION WITH INTERACTIVE GEOMETRIC CANVAS
          ========================================================= */}
      <section className="relative min-h-screen lg:h-screen lg:max-h-[100dvh] w-full flex flex-col justify-between items-center px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-4 sm:pb-6 overflow-hidden z-10">
        
        {/* Luxury Salon Hero Background — Tailored for Mobile & Desktop */}
        <div
          className="absolute top-16 sm:top-24 inset-x-0 w-full h-[290px] sm:h-[380px] lg:h-[calc(100%-6rem)] bg-cover bg-top lg:bg-center bg-no-repeat transition-all duration-700 pointer-events-none"
          style={{
            backgroundImage: `url('${activeHero?.backgroundUrl || '/images/hero-banner.png'}')`,
          }}
        >
          {/* Subtle bottom fade mask on mobile so it seamlessly blends into the rest of the dark hero */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[#050B14] lg:hidden" />
        </div>

        {/* Center Live Interactive Geometric Canvas Animation — Height: 75vh-80vh, Width: 100% */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-[70vh] sm:h-[80vh] flex items-center justify-center pointer-events-none z-10 overflow-hidden">
          <HypotrochoidAnimation
            variant="hero"
            arms={heroArms}
            speed={heroSpeed}
            ratio={heroRatio}
            className="w-full h-full opacity-90 drop-shadow-[0_0_50px_rgba(194,24,91,0.65)]"
          />
        </div>

        {/* Top/Center Main Stack */}
        <div className="relative flex-1 flex flex-col justify-center items-center max-w-3xl lg:max-w-4xl mx-auto text-center space-y-2.5 sm:space-y-3.5 z-20 px-2 sm:px-4 my-auto">
          
          {/* Live Status Indicator Pill (Matches Reference) */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/60 light:bg-white/85 backdrop-blur-md border border-emerald-500/30 text-xs shadow-md"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-gray-300 light:text-slate-700 text-[11px] font-medium">Live Status:</span>
            <span className="text-emerald-400 font-bold text-[11px]">Open</span>
            <ChevronRight className="w-3 h-3 text-gray-400" />
          </motion.div>

          {/* Crest Logo Header with Aura Mode Controls */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="relative flex flex-col items-center justify-center"
          >
            <div className="relative flex items-center justify-center">
              {/* Central Crest */}
              <div className="relative z-10 w-14 h-14 sm:w-16 sm:h-16 p-1.5 rounded-2xl bg-[#09030A]/70 light:bg-white/80 backdrop-blur-md flex items-center justify-center shadow-2xl hover:scale-105 transition-transform duration-300 border border-[#E0F2FE]/40 light:border-pink-300">
                <Image
                  src="/logo.png"
                  alt="RohitRoyal Saloon Crest"
                  width={56}
                  height={56}
                  className="object-contain drop-shadow-[0_6px_20px_rgba(194,24,91,0.6)]"
                  priority
                />
              </div>
            </div>

            {/* Interactive Canvas Orbit Controls */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 z-20">
              <span className="text-[9px] sm:text-[10px] text-white light:text-white uppercase tracking-widest font-bold mr-1 drop-shadow-md">
                Aura Mode:
              </span>
              {[
                { label: '3 Arms', arms: 3, ratio: -2, speed: 0.018 },
                { label: '4 Arms (Lotus)', arms: 4, ratio: -3, speed: 0.016 },
                { label: '5 Arms (Star)', arms: 5, ratio: -4, speed: 0.014 },
                { label: 'Velocity', arms: 4, ratio: -3, speed: 0.032 },
              ].map((mode) => {
                const isCurrent = heroArms === mode.arms && (mode.label !== 'Velocity' ? heroSpeed < 0.025 : heroSpeed > 0.025);
                return (
                  <button
                    key={mode.label}
                    onClick={() => {
                      setHeroArms(mode.arms);
                      setHeroRatio(mode.ratio);
                      setHeroSpeed(mode.speed);
                    }}
                    className={`px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider transition-all duration-300 shadow-md ${
                      isCurrent
                        ? 'bg-[#C2185B] text-white shadow-[0_0_12px_#C2185B] border border-[#E0F2FE]/60 scale-105'
                        : 'bg-black/60 light:bg-white/85 backdrop-blur-md border border-white/20 light:border-pink-200 text-gray-200 light:text-slate-800 hover:text-white light:hover:text-black hover:border-[#C2185B]'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Subtitle tag in Pale Sky & Raspberry */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-black/60 light:bg-white/85 backdrop-blur-md text-[#E0F2FE] light:text-[#C2185B] text-[10px] sm:text-[11px] font-bold tracking-[0.25em] uppercase shadow-xl border border-[#C2185B]/40 light:border-pink-300"
          >
            <Sparkles className="w-3 h-3 text-[#E0F2FE] light:text-[#C2185B]" />
            <span>Haute Grooming & Contemporary Barber Sanctuary</span>
          </motion.div>

          {/* Headline (Your Style. Your in White, Identity. in Golden Amber matching screenshot) */}
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-black tracking-tight leading-[1.08] drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]"
          >
            {activeHero?.headline ? (
              <span className="whitespace-pre-line text-white">
                {activeHero.headline}
              </span>
            ) : (
              <>
                <span className="text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">Your Style. Your</span>{' '}
                <br className="sm:hidden" />
                <span className="text-amber-400 font-serif drop-shadow-[0_4px_20px_rgba(245,158,11,0.7)]" style={{ color: '#FBBF24' }}>
                  Identity.
                </span>
              </>
            )}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="max-w-xl mx-auto text-xs sm:text-sm text-gray-100 light:text-slate-800 font-medium leading-relaxed tracking-wide px-4 py-1.5 rounded-xl bg-black/45 light:bg-white/70 backdrop-blur-sm border border-white/10 light:border-pink-200/50 shadow-lg"
          >
            {activeHero?.subheadline || 'Delhi\'s most coveted haute grooming destination. Where artistry meets obsession.'}
          </motion.p>

          {/* CTAs (Full width on mobile with clean arrows) */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="w-full max-w-md flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3.5 pt-1"
          >
            <Link
              href="/#booking"
              className="w-full sm:w-auto px-7 py-3 rounded-full bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] border border-[#E0F2FE]/40 text-white font-extrabold text-xs uppercase tracking-[0.14em] transition-all duration-300 shadow-[0_8px_25px_rgba(194,24,91,0.55)] hover:shadow-[0_12px_35px_rgba(224,242,254,0.6)] hover:scale-105 flex items-center justify-center gap-2 group"
            >
              <span>Instant Appointment Booking</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/#services"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-black/60 light:bg-white/80 backdrop-blur-md border border-amber-300/40 text-white light:text-slate-900 font-semibold text-xs uppercase tracking-[0.14em] transition-all duration-300 flex items-center justify-center gap-2 hover:scale-105 hover:border-amber-400"
            >
              <span>Build Custom Ritual</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
            </Link>
          </motion.div>

        </div>

        {/* Bottom Interactive Micro-Stats Bar (2x2 on mobile matching screenshot) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="w-full max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 z-20 pt-2 pb-1"
        >
          <div className="biz-card-interactive p-3 sm:p-3.5 rounded-2xl text-left bg-black/60 light:bg-white/85 backdrop-blur-md border border-white/10 light:border-pink-200 shadow-lg flex items-center gap-2.5">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400 shrink-0" />
            <div>
              <div className="text-sm sm:text-base font-serif font-black text-white light:text-slate-900 leading-tight">4.9 ★</div>
              <div className="text-[10px] text-gray-300 light:text-slate-600 font-medium">Verified Client Score</div>
            </div>
          </div>
          <div className="biz-card-interactive p-3 sm:p-3.5 rounded-2xl text-left bg-black/60 light:bg-white/85 backdrop-blur-md border border-white/10 light:border-pink-200 shadow-lg flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-pink-400 shrink-0" />
            <div>
              <div className="text-sm sm:text-base font-serif font-black text-white light:text-slate-900 leading-tight">100%</div>
              <div className="text-[10px] text-gray-300 light:text-slate-600 font-medium">Zero Double Booking</div>
            </div>
          </div>
          <div className="biz-card-interactive p-3 sm:p-3.5 rounded-2xl text-left bg-black/60 light:bg-white/85 backdrop-blur-md border border-white/10 light:border-pink-200 shadow-lg flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <div className="text-sm sm:text-base font-serif font-black text-white light:text-slate-900 leading-tight">Razorpay</div>
              <div className="text-[10px] text-gray-300 light:text-slate-600 font-medium">256-Bit SSL Gateway</div>
            </div>
          </div>
          <div className="biz-card-interactive p-3 sm:p-3.5 rounded-2xl text-left bg-black/60 light:bg-white/85 backdrop-blur-md border border-white/10 light:border-pink-200 shadow-lg flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <div className="text-sm sm:text-base font-serif font-black text-white light:text-slate-900 leading-tight">100%</div>
              <div className="text-[10px] text-gray-300 light:text-slate-600 font-medium">In-Salon Luxury Craft</div>
            </div>
          </div>
        </motion.div>

      </section>

      {/* =========================================================
          OUR SERVICES QUICK CATEGORY CAROUSEL / STRIP (Matches Screenshot)
          ========================================================= */}
      <section className="max-w-5xl mx-auto px-4 py-8 rounded-3xl bg-[#FAF7F2] text-slate-900 border border-amber-900/10 shadow-xl my-6">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="h-[1px] w-12 bg-amber-700/40" />
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-slate-900 tracking-wide">
            Our Services
          </h2>
          <div className="h-[1px] w-12 bg-amber-700/40" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {[
            { label: 'Hair Care', icon: Scissors, cat: 'HAIRCUT' },
            { label: 'Skin & Facials', icon: Sparkles, cat: 'SKIN SPA' },
            { label: 'Makeup (Bridal & Party)', icon: Palette, cat: 'REJUVENATION' },
            { label: 'Nails & Care', icon: Droplet, cat: 'ALL' },
            { label: "Men's Grooming", icon: UserCheck, cat: 'BEARD' },
          ].map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={() => {
                setActiveCategory(cat.cat);
                const el = document.getElementById('services');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="p-4 rounded-2xl bg-[#FFFDF9] hover:bg-white border border-amber-900/10 hover:border-[#C2185B]/40 transition-all shadow-sm hover:shadow-md flex flex-col items-center justify-center text-center gap-2 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-50 group-hover:bg-pink-50 flex items-center justify-center transition-colors">
                <cat.icon className="w-6 h-6 text-slate-800 group-hover:text-[#C2185B] transition-colors" />
              </div>
              <span className="font-bold text-xs text-slate-800 group-hover:text-[#C2185B] transition-colors leading-tight">
                {cat.label}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <Link
            href="/services"
            className="px-6 py-2.5 rounded-full border border-amber-900/40 hover:border-amber-900 bg-white hover:bg-amber-50 text-slate-900 font-bold text-xs tracking-wider uppercase transition-all shadow-sm flex items-center gap-2 hover:scale-105"
          >
            <span>View All Services</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Main Content Sections with Balanced Luxury Spacing */}
      <div className="space-y-12 sm:space-y-16 lg:space-y-20 relative mt-6 sm:mt-10">


      {/* =========================================================
          2. INTERACTIVE GROOMING MENU & CUSTOM RITUAL BUILDER
          ========================================================= */}
      <section id="services" className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10 scroll-mt-28 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#2C0F27] light:border-pink-200 pb-6">
          <div className="space-y-2">
            <span className="text-[#E0F2FE] light:text-[#C2185B] text-[11px] font-bold tracking-[0.28em] uppercase flex items-center gap-2">
              <Flame className="w-3.5 h-3.5 text-[#C2185B]" />
              <span>Interactive Grooming Menu</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-serif font-black text-white light:text-slate-900">
              Craft Services & Rituals
            </h2>
          </div>
          <p className="text-xs text-gray-400 light:text-slate-600 max-w-md leading-relaxed font-light">
            Click <strong className="text-white light:text-slate-900 font-bold">"+ Add to Ritual"</strong> on any treatment to combine services into a custom package with live time and investment calculation.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {['ALL', 'HAIRCUT', 'BEARD', 'REJUVENATION', 'COLOUR', 'SKIN SPA'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                activeCategory === cat
                  ? 'bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white shadow-lg shadow-[#C2185B]/30 border border-[#E0F2FE]/40'
                  : 'bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 text-gray-400 light:text-slate-700 hover:text-white light:hover:text-black hover:border-[#C2185B]'
              }`}
            >
              {cat === 'ALL' ? 'All Treatments' : cat}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredServices.map((service, index) => {
            const isSelectedInRitual = ritualCart.isInCart(service.id);
            return (
              <motion.div
                key={service.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className={`group biz-card-interactive rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                  isSelectedInRitual
                    ? 'border-[#C2185B] shadow-[0_0_30px_rgba(194,24,91,0.35)]'
                    : 'border-[#2C0F27] light:border-pink-200'
                }`}
              >
                <div className="relative h-64 w-full overflow-hidden bg-[#180B1B]">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09030A] via-transparent to-black/30" />
                  
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full biz-glass-panel text-[10px] font-bold tracking-widest text-[#E0F2FE] light:text-[#C2185B] uppercase border border-[#C2185B]/30">
                      {service.category}
                    </span>
                    {service.tag && (
                      <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white font-extrabold text-[9px] uppercase tracking-wider shadow-md border border-[#E0F2FE]/30">
                        {service.tag}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3.5 right-3.5 px-3 py-1 rounded-full bg-black/80 backdrop-blur-md text-[11px] font-medium text-white flex items-center gap-1.5 border border-[#E0F2FE]/25 keep-white">
                    <Clock className="w-3.5 h-3.5 text-[#E0F2FE]" />
                    <span>{service.durationMinutes} mins</span>
                  </div>
                </div>

                <div className="p-7 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-2.5">
                    <h3 className="font-serif font-bold text-xl text-white light:text-slate-900 group-hover:text-[#E0F2FE] light:group-hover:text-[#C2185B] transition-colors duration-300">
                      {service.title}
                    </h3>
                    <p className="text-xs text-gray-400 light:text-slate-600 leading-relaxed font-light">
                      {service.desc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#2C0F27] light:border-pink-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 light:text-slate-500 uppercase tracking-wider block">Investment</span>
                      <div className="text-2xl font-bold font-serif text-[#E0F2FE] light:text-[#C2185B]">
                        {formatCurrencyINR(service.price)}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        const added = ritualCart.toggleItem({
                          id: service.id,
                          title: service.title,
                          price: service.price,
                          durationMinutes: service.durationMinutes,
                          category: service.category,
                          image: service.image,
                          desc: service.desc,
                        });
                        if (added) {
                          toast.success(
                            'Added to Ritual Cart!',
                            `"${service.title}" is in your custom ritual (${ritualCart.itemCount + 1} services).`
                          );
                        } else {
                          toast.delete(
                            'Removed from Ritual',
                            `"${service.title}" removed.`
                          );
                        }
                      }}
                      className={`px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center gap-1.5 shadow-md ${
                        isSelectedInRitual
                          ? 'bg-[#C2185B] text-white border border-[#E0F2FE]/50 shadow-[0_0_15px_#C2185B]'
                          : 'bg-[#180B1B] light:bg-slate-100 hover:bg-[#C2185B]/20 text-gray-300 light:text-slate-700 hover:text-white light:hover:text-black border border-[#2C0F27] light:border-slate-300'
                      }`}
                    >
                      {isSelectedInRitual ? (
                        <>
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>In Ritual</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Ritual</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Live Interactive Ritual Builder Summary Dock */}
        <div className="biz-glass-panel p-6 sm:p-8 rounded-3xl border border-[#C2185B]/40 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#C2185B]/30 light:bg-pink-100 text-[#E0F2FE] light:text-[#C2185B] text-[10px] font-bold uppercase tracking-wider border border-[#C2185B]">
                Your Configured Ritual ({ritualCart.itemCount} Selected)
              </span>
              <span className="text-xs text-emerald-400 light:text-emerald-700 font-bold">Ready to Reserve</span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {ritualCart.items.map(s => (
                <span
                  key={s.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#180B1B] light:bg-slate-100 border border-[#2C0F27] light:border-slate-300 text-white light:text-slate-900 text-xs font-medium"
                >
                  <span>{s.title}</span>
                  <button
                    onClick={() => {
                      ritualCart.removeItem(s.id);
                      toast.delete('Removed from Ritual', `"${s.title}" removed.`);
                    }}
                    className="text-gray-400 light:text-slate-500 hover:text-rose-400 font-bold ml-1"
                    title="Remove"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-6 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 border-[#2C0F27] light:border-pink-100 pt-4 lg:pt-0">
            <div className="text-left lg:text-right">
              <div className="text-[11px] text-gray-400 light:text-slate-500 uppercase tracking-wider">
                Total: <span className="text-[#E0F2FE] light:text-[#C2185B] font-bold">{ritualCart.totalMinutes} mins</span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold font-serif text-[#E0F2FE] light:text-[#C2185B]">
                {formatCurrencyINR(ritualCart.totalPrice)}
              </div>
            </div>

            <button
              onClick={transferRitualToBooking}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] border border-[#E0F2FE]/40 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#C2185B]/40 hover:shadow-[0_0_25px_rgba(224,242,254,0.5)] hover:scale-105 transition-all flex items-center gap-2"
            >
              <span>Book Selected Ritual</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

      </section>


      {/* =========================================================
          3. INTERACTIVE SIGNATURE LOOKBOOK & CRANIAL MATCH
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12 relative z-10">
        
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-[#E0F2FE] light:text-[#C2185B] text-[11px] font-bold tracking-[0.28em] uppercase">Interactive Style Matcher</span>
          <h2 className="text-3xl sm:text-5xl font-serif font-black text-white light:text-slate-900">
            Curated Signature Looks
          </h2>
          <p className="text-xs text-gray-400 light:text-slate-600 leading-relaxed font-light">
            Select an aesthetic archetype to inspect recommended cranial contouring, maintenance schedule, and product formulations.
          </p>
        </div>

        {/* Lookbook Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
          {activeLookbook.map((item, idx) => (
            <button
              key={item.title}
              onClick={() => setActiveLookIndex(idx)}
              className={`p-3.5 rounded-2xl text-left transition-all duration-300 border ${
                activeLookIndex === idx
                  ? 'biz-glass-panel border-[#C2185B] text-white light:text-slate-900 shadow-lg shadow-[#C2185B]/30 scale-[1.02]'
                  : 'bg-[#180B1B] light:bg-white border-[#2C0F27] light:border-pink-200 text-gray-400 light:text-slate-700 hover:text-white light:hover:text-black hover:border-[#C2185B]'
              }`}
            >
              <span className="text-[10px] font-mono text-[#E0F2FE] light:text-[#C2185B] font-bold block">0{idx + 1}</span>
              <span className="text-xs font-serif font-bold line-clamp-1 mt-0.5 text-white light:text-slate-900">{item.title}</span>
            </button>
          ))}
        </div>

        {/* Lookbook Interactive Showcase Card */}
        {(() => {
          const currentLook = activeLookbook[activeLookIndex] || activeLookbook[0];
          return (
            <div className="biz-glass-panel rounded-3xl overflow-hidden border border-[#C2185B]/35 shadow-2xl grid grid-cols-1 lg:grid-cols-2">
              <div className="relative h-80 lg:h-auto min-h-[380px] overflow-hidden">
                <img
                  src={currentLook.image}
                  alt={currentLook.title}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09030A] via-transparent to-black/30" />
                <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full biz-glass-panel text-xs font-bold text-[#E0F2FE] light:text-[#C2185B] uppercase tracking-wider border border-[#C2185B]">
                  {currentLook.category}
                </span>
              </div>

              <div className="p-8 sm:p-12 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-serif font-black text-white light:text-slate-900">
                      {currentLook.title}
                    </h3>
                    <div className="text-xl font-serif font-bold text-[#E0F2FE] light:text-[#C2185B] mt-1">
                      {formatCurrencyINR(currentLook.price)}
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-[#180B1B] light:bg-pink-50/70 border border-[#2C0F27] light:border-pink-200">
                      <span className="text-gray-400 light:text-slate-600 uppercase tracking-wider text-[10px] font-bold block mb-1">Recommended Facial Profile</span>
                      <p className="text-white light:text-slate-900 font-medium">{currentLook.faceShape}</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#180B1B] light:bg-pink-50/70 border border-[#2C0F27] light:border-pink-200">
                      <span className="text-gray-400 light:text-slate-600 uppercase tracking-wider text-[10px] font-bold block mb-1">Stylist Recommendation & Grooming Routine</span>
                      <p className="text-gray-300 light:text-slate-700 font-light leading-relaxed">{currentLook.stylingTip}</p>
                    </div>

                    <div className="flex items-center gap-2 text-gray-400 light:text-slate-600 text-[11px] pt-1">
                      <Clock className="w-3.5 h-3.5 text-[#E0F2FE] light:text-[#C2185B]" />
                      <span>Recommended Maintenance: <strong className="text-white light:text-slate-900">{currentLook.maintenance}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#2C0F27] light:border-pink-100 flex items-center justify-between gap-4">
                  <button
                    onClick={() => {
                      setSelectedService(currentLook.serviceTitle);
                      setServicePrice(currentLook.price);
                      const el = document.getElementById('booking');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] border border-[#E0F2FE]/40 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#C2185B]/30 hover:scale-105 transition-all text-center"
                  >
                    Lock Chair for This Look
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      </section>


      {/* =========================================================
          4. THE ROHITROYAL DISTINCTION & BRAND PILLARS
          ========================================================= */}
      <section id="about" className="py-6 sm:py-10 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16">
          
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="text-[#E0F2FE] light:text-[#C2185B] text-[11px] font-bold tracking-[0.28em] uppercase">The RohitRoyal Distinction</span>
              <h2 className="text-3xl sm:text-5xl font-serif font-black text-white light:text-slate-900">
                Built for Those Who Settle for Nothing Less
              </h2>
            </div>
            
            {/* Signature Animated Badge */}
            <div className="biz-glass-panel px-5 py-3 rounded-2xl flex items-center gap-3 border border-[#C2185B]/40">
              <HypotrochoidAnimation variant="badge" size={48} speed={0.022} />
              <div className="text-left">
                <div className="text-[10px] uppercase tracking-wider text-[#E0F2FE] light:text-[#C2185B] font-bold">Royal Signature</div>
                <div className="text-xs text-white/90 light:text-slate-900 font-medium">Harmonic Precision</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
            {pillars.map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={i}
                  className="biz-card-interactive p-8 rounded-3xl space-y-5"
                >
                  <div className="w-13 h-13 rounded-2xl biz-glass-panel p-3.5 flex items-center justify-center text-[#E0F2FE] light:text-[#C2185B] border border-[#C2185B]/35 shadow-inner">
                    <Icon className="w-6 h-6 stroke-[1.8]" />
                  </div>
                  <h3 className="font-serif font-bold text-lg text-white light:text-slate-900">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-gray-400 light:text-slate-600 leading-relaxed font-light">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </section>


      {/* =========================================================
          5. TESTIMONIALS & CLIENT SCORE
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12 relative z-10">
        
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-[#E0F2FE] light:text-[#C2185B] text-[11px] font-bold tracking-[0.28em] uppercase">Guest Endorsements</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-white light:text-slate-900">
            Stories of Regal Satisfaction
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayTestimonials.map((t, idx) => (
            <div
              key={idx}
              className="biz-card-interactive p-8 rounded-3xl flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex text-[#C2185B] gap-1">
                  {Array.from({ length: t.rating }).map((_, starIdx) => (
                    <Star key={starIdx} className="w-4 h-4 fill-[#C2185B] text-[#C2185B]" />
                  ))}
                </div>
                <p className="text-xs text-gray-300 light:text-slate-700 leading-relaxed font-light italic">
                  "{t.comment}"
                </p>
              </div>

              <div className="border-t border-[#2C0F27] light:border-pink-100 pt-4">
                <h4 className="font-serif font-bold text-sm text-white light:text-slate-900">{t.name}</h4>
                <span className="text-[11px] text-[#E0F2FE] light:text-[#C2185B] uppercase tracking-wider font-semibold">{t.role}</span>
              </div>
            </div>
          ))}
        </div>

      </section>


      {/* =========================================================
          5.5 FREELANCER RECRUITMENT & NETWORK SECTION
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        <div className="biz-glass-panel rounded-3xl p-8 sm:p-14 border border-[#0066FF]/35 relative overflow-hidden bg-gradient-to-br from-[#090D14]/90 via-[#0A1220]/80 to-[#120816]/90">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#0066FF]/15 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#C2185B]/15 rounded-full blur-[100px] pointer-events-none" />
          
          <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0066FF]/15 border border-[#0066FF]/30 text-[11px] font-bold text-[#00D2FF] tracking-widest uppercase">
              <Briefcase className="w-3.5 h-3.5 text-[#00D2FF]" />
              <span>RRB Professional Partner Network</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-serif font-black text-white light:text-slate-900 leading-tight">
              Your Talent. Your Schedule.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00D2FF] via-[#0066FF] to-[#C2185B]">Your Growth.</span>
            </h2>

            <p className="text-sm sm:text-base text-gray-300 light:text-slate-600 font-light leading-relaxed max-w-2xl mx-auto">
              Join RRB Salon&apos;s professional network and grow your beauty and grooming career. Set your own hours, reach verified clients across Delhi NCR, and keep up to 90% of your earnings.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-2xl mx-auto text-left">
              <div className="bg-[#12181A]/80 light:bg-slate-100 p-3.5 rounded-2xl border border-[#202E33] light:border-slate-300">
                <div className="text-xl font-bold text-[#00D2FF]">Up to 90%</div>
                <div className="text-[11px] text-gray-400 mt-0.5">Earnings Retained</div>
              </div>
              <div className="bg-[#12181A]/80 light:bg-slate-100 p-3.5 rounded-2xl border border-[#202E33] light:border-slate-300">
                <div className="text-xl font-bold text-emerald-400">Flexible</div>
                <div className="text-[11px] text-gray-400 mt-0.5">Your Schedule</div>
              </div>
              <div className="bg-[#12181A]/80 light:bg-slate-100 p-3.5 rounded-2xl border border-[#202E33] light:border-slate-300">
                <div className="text-xl font-bold text-amber-400">Home/Salon</div>
                <div className="text-[11px] text-gray-400 mt-0.5">Dual Modes</div>
              </div>
              <div className="bg-[#12181A]/80 light:bg-slate-100 p-3.5 rounded-2xl border border-[#202E33] light:border-slate-300">
                <div className="text-xl font-bold text-purple-400">Weekly</div>
                <div className="text-[11px] text-gray-400 mt-0.5">Direct Payouts</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/join-as-freelancer"
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-[#0066FF] to-[#00D2FF] text-white font-extrabold text-xs uppercase tracking-[0.16em] transition-all shadow-[0_10px_30px_rgba(0,102,255,0.4)] hover:scale-105 flex items-center justify-center gap-2 group"
              >
                <span>Join as a Freelancer</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/freelancers"
                className="w-full sm:w-auto px-7 py-4 rounded-full bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 text-white light:text-slate-900 font-semibold text-xs uppercase tracking-wider hover:border-[#00D2FF] transition-all flex items-center justify-center gap-2"
              >
                <span>Browse Freelancers</span>
                <ChevronRight className="w-4 h-4 text-[#00D2FF]" />
              </Link>
            </div>
          </div>
        </div>
      </section>


      {/* =========================================================
          6. INTERACTIVE APPOINTMENT & WHATSAPP BOOKING
          ========================================================= */}
      <section id="booking" className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 scroll-mt-28 relative z-10">
        
        <div className="biz-glass-panel rounded-3xl p-4 sm:p-8 lg:p-12 space-y-8 sm:space-y-10 shadow-2xl relative overflow-hidden border border-[#C2185B]/35">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[#E0F2FE] light:text-[#C2185B] text-[11px] font-bold tracking-[0.28em] uppercase">Immediate Suite Reservation</span>
            <h2 className="text-3xl sm:text-5xl font-serif font-black text-white light:text-slate-900">
              Reserve Your Private Chair
            </h2>
            <p className="text-xs text-gray-400 light:text-slate-600 font-light leading-relaxed">
              Locked exclusively for you with instant Razorpay booking or direct concierge support on WhatsApp.
            </p>
          </div>

          <form onSubmit={handleBookingSubmit} className="space-y-6 text-xs">
            
            {/* Service & Price Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {ritualCart.itemCount > 1 ? (
                <div className="sm:col-span-2 p-5 rounded-3xl bg-gradient-to-br from-[#1A0A1E] to-[#120516] light:bg-pink-50/80 border border-[#C2185B]/50 shadow-lg space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#C2185B] text-white text-[10px] font-bold uppercase tracking-wider shadow-md">
                        Custom Ritual Package ({ritualCart.itemCount} Services)
                      </span>
                      <span className="text-gray-400 light:text-slate-600 text-xs font-medium">
                        • {ritualCart.totalMinutes} mins total duration
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={ritualCart.openDrawer}
                        className="px-3.5 py-1.5 rounded-xl bg-white/10 light:bg-black/5 hover:bg-white/20 text-white light:text-slate-900 text-xs font-bold transition-colors flex items-center gap-1.5"
                      >
                        <span>Edit Services</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          ritualCart.clearCart();
                          setSelectedService(activeServices[0]?.title || 'Precision Haircut & Style');
                          setServicePrice(activeServices[0]?.price || 750);
                        }}
                        className="px-2.5 py-1.5 rounded-xl text-gray-400 hover:text-rose-400 text-xs transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {ritualCart.items.map((it) => (
                      <span
                        key={it.id}
                        className="px-3 py-1.5 rounded-xl bg-[#230C28] light:bg-white border border-[#C2185B]/30 light:border-pink-200 text-white light:text-slate-900 text-xs font-medium flex items-center gap-2"
                      >
                        <span>{it.title}</span>
                        <span className="text-[#C2185B] font-bold">({formatCurrencyINR(it.price)})</span>
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#2C0F27] light:border-pink-200 flex items-center justify-between text-xs">
                    <span className="text-gray-400 light:text-slate-600">Combined Session Investment:</span>
                    <span className="text-xl font-serif font-black text-[#C2185B]">
                      {formatCurrencyINR(ritualCart.totalPrice)}
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-gray-300 light:text-slate-700 font-semibold mb-2">Select Treatment / Service</label>
                    <select
                      value={selectedService}
                      onChange={(e) => {
                        setSelectedService(e.target.value);
                        const found = activeServices.find(s => s.title === e.target.value);
                        if (found) setServicePrice(found.price);
                      }}
                      className="w-full px-4 py-3 bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 rounded-2xl text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B] text-xs transition-all shadow-sm"
                    >
                      {activeServices.map(s => (
                        <option key={s.id} value={s.title}>{s.title} — {formatCurrencyINR(s.price)}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-300 light:text-slate-700 font-semibold mb-2">Total Estimated Investment</label>
                    <div className="px-4 py-3 bg-[#180B1B] light:bg-pink-50/60 border border-[#2C0F27] light:border-pink-200 rounded-2xl text-[#E0F2FE] light:text-[#C2185B] font-bold font-serif text-base flex items-center justify-between">
                      <span className="truncate pr-2 text-white light:text-slate-900">{selectedService}</span>
                      <span className="text-[#C2185B] shrink-0 font-black">{formatCurrencyINR(servicePrice)}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Date and Visual Time Slot Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-gray-300 light:text-slate-700 font-semibold mb-2">Preferred Date</label>
                <input
                  type="date"
                  value={date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 rounded-2xl text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B] text-xs transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-gray-300 light:text-slate-700 font-semibold mb-2">Available Time Slot</label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-4 py-3 bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 rounded-2xl text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B] text-xs transition-all shadow-sm"
                >
                  {TIME_SLOTS.map((slot) => {
                    const isBooked = bookedSlotsOnDate.includes(slot);
                    return (
                      <option key={slot} value={slot} disabled={isBooked}>
                        {slot} {isBooked ? '— (Booked / Reserved)' : '— Available'}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Client Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-gray-300 light:text-slate-700 font-semibold mb-2">Your Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Enter full name"
                  className="w-full px-4 py-3 bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 rounded-2xl text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B] text-xs transition-all shadow-sm placeholder:text-gray-500 light:placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 light:text-slate-700 font-semibold mb-2">Contact Mobile Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 rounded-2xl text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B] text-xs transition-all shadow-sm placeholder:text-gray-500 light:placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-300 light:text-slate-700 font-semibold mb-2">Special Grooming Instructions (Optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Scissor work only on top, skin fade taper on sides"
                className="w-full px-4 py-3 bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 rounded-2xl text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B] text-xs transition-all shadow-sm placeholder:text-gray-500 light:placeholder:text-slate-400"
              />
            </div>

            {/* Payment Method Selector (2 Clean Options: Pay After Service vs Pay Online) */}
            <div className="space-y-3 pt-2">
              <label className="block text-gray-300 light:text-slate-700 font-bold text-xs uppercase tracking-wider">
                Select Payment Option
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                
                {/* Option 1: Pay After Service */}
                <div
                  onClick={() => setPaymentOption('PAY_AT_SALON')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all relative ${
                    paymentOption === 'PAY_AT_SALON'
                      ? 'border-[#C2185B] bg-[#C2185B]/15 shadow-lg shadow-[#C2185B]/20 scale-[1.01]'
                      : 'border-[#2C0F27] light:border-pink-200 bg-[#180B1B]/60 light:bg-slate-50 hover:border-[#C2185B]/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-xs text-white light:text-slate-900 flex items-center gap-2">
                      <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentOption === 'PAY_AT_SALON' ? 'border-[#C2185B] bg-[#C2185B]' : 'border-gray-500'}`}>
                        {paymentOption === 'PAY_AT_SALON' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                      1. Pay After Service
                    </span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Zero Upfront
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 light:text-slate-600 leading-relaxed">
                    Confirm your appointment chair now with <strong className="text-white light:text-slate-900">no advance payment</strong>. Pay via Cash, Card, or UPI at salon desk after your service.
                  </p>
                </div>

                {/* Option 2: Pay Online Razorpay */}
                <div
                  onClick={() => setPaymentOption('ONLINE_RAZORPAY')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all relative ${
                    paymentOption === 'ONLINE_RAZORPAY'
                      ? 'border-[#00D2FF] bg-[#00D2FF]/10 shadow-lg shadow-[#00D2FF]/20 scale-[1.01]'
                      : 'border-[#2C0F27] light:border-pink-200 bg-[#180B1B]/60 light:bg-slate-50 hover:border-[#00D2FF]/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-xs text-white light:text-slate-900 flex items-center gap-2">
                      <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentOption === 'ONLINE_RAZORPAY' ? 'border-[#00D2FF] bg-[#00D2FF]' : 'border-gray-500'}`}>
                        {paymentOption === 'ONLINE_RAZORPAY' && <span className="w-1.5 h-1.5 rounded-full bg-black" />}
                      </span>
                      2. Pay Online (Razorpay)
                    </span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      100% Digital
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 light:text-slate-600 leading-relaxed">
                    Secure 100% online payment via UPI (Google Pay, PhonePe, Paytm), Cards, or NetBanking. Zero waiting time at reception.
                  </p>
                </div>

              </div>

              {/* Live Booking Summary Strip */}
              <div className="p-3.5 rounded-2xl bg-[#0e0710] light:bg-pink-50/70 border border-[#2C0F27] light:border-pink-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-gray-400 light:text-slate-500 block text-[10px]">Total Service Investment</span>
                  <span className="font-extrabold text-white light:text-slate-900 font-mono text-base">
                    {formatCurrencyINR(ritualCart.itemCount > 0 ? ritualCart.totalPrice : servicePrice)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 light:text-slate-500 block text-[10px]">Payment Mode</span>
                  <span className={`font-bold text-xs ${paymentOption === 'ONLINE_RAZORPAY' ? 'text-[#00D2FF]' : 'text-amber-400'}`}>
                    {paymentOption === 'ONLINE_RAZORPAY' ? 'Full Online (Razorpay)' : 'Pay at Salon Desk'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 light:text-slate-500 block text-[10px]">Chair Status</span>
                  <span className="font-bold text-emerald-400 text-xs">Reserved Exclusively</span>
                </div>
              </div>
            </div>

            {/* Single Streamlined Primary Booking CTA */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isBookingLoading}
                className="w-full py-4 rounded-full bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] border border-[#E0F2FE]/40 text-white font-extrabold text-xs uppercase tracking-[0.16em] transition-all duration-300 shadow-xl hover:shadow-[0_0_35px_rgba(194,24,91,0.5)] hover:scale-[1.01] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isBookingLoading ? (
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Securing Your Chair...</span>
                  </div>
                ) : paymentOption === 'PAY_AT_SALON' ? (
                  <>
                    <span>Confirm Booking (Pay After Service)</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </>
                ) : (
                  <>
                    <span>Pay {formatCurrencyINR(ritualCart.itemCount > 0 ? ritualCart.totalPrice : servicePrice)} Online & Confirm</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </>
                )}
              </button>
            </div>

          </form>

        </div>

      </section>


      {/* =========================================================
          7. INTERACTIVE FAQ ACCORDION SECTION
          ========================================================= */}
      <section className="max-w-4xl mx-auto px-4 sm:px-8 space-y-8 relative z-10">
        
        <div className="text-center space-y-2">
          <span className="text-[#E0F2FE] light:text-[#C2185B] text-[11px] font-bold tracking-[0.28em] uppercase">Clarifications & Protocol</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-white light:text-slate-900">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {displayFaqs.map((faq, i) => {
            const isOpen = openFaqIndex === i;
            return (
              <div
                key={i}
                className="biz-glass-panel rounded-2xl overflow-hidden border border-[#2C0F27] light:border-pink-200 transition-all duration-300"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 text-sm font-serif font-bold text-white light:text-slate-900 hover:text-[#E0F2FE] light:hover:text-[#C2185B] transition-colors"
                >
                  <span>{faq.question}</span>
                  <div className={`p-1.5 rounded-full bg-[#180B1B] light:bg-slate-100 text-[#E0F2FE] light:text-[#C2185B] border border-[#2C0F27] light:border-slate-300 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-6 pb-6 text-xs text-gray-300 light:text-slate-700 font-light leading-relaxed border-t border-[#2C0F27] light:border-pink-100 pt-4"
                  >
                    {faq.answer}
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

      </section>


      {/* =========================================================
          8. BOOKING CONFIRMATION DIALOG MODAL
          ========================================================= */}
      {bookingConfirmed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="biz-glass-panel rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 text-center shadow-2xl border border-[#C2185B]">
            
            {/* Live Celebration Animation */}
            <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
              <HypotrochoidAnimation variant="compact" size={112} speed={0.024} />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-12 h-12 rounded-full bg-[#C2185B] flex items-center justify-center text-white shadow-lg shadow-[#C2185B]/50">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
              </div>
            </div>

            <div>
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest block">
                Booking Request Submitted — Awaiting Confirmation
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white light:text-slate-900 mt-1">
                Your Request is Under Salon Review
              </h3>
              <p className="text-xs text-gray-300 light:text-slate-600 mt-1.5">
                Booking Reference: <strong className="text-[#E0F2FE] light:text-[#C2185B] font-mono font-bold text-sm">{bookingConfirmed.appointmentNumber}</strong>
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 font-semibold text-[11px]">
                <Clock className="w-3 h-3" />
                <span>Awaiting Salon Admin Confirmation</span>
              </div>
            </div>

            <div className="bg-[#180B1B] light:bg-slate-50 p-4 rounded-2xl border border-[#2C0F27] light:border-slate-200 text-xs text-left space-y-2.5">
              <div className="flex justify-between text-gray-300 light:text-slate-600">
                <span>Treatment:</span>
                <span className="font-semibold text-white light:text-slate-900 text-right max-w-[200px] truncate">
                  {bookingConfirmed.services?.map((s: any) => s.name).join(' + ') || selectedService}
                </span>
              </div>
              <div className="flex justify-between text-gray-300 light:text-slate-600">
                <span>Date & Time:</span>
                <span className="font-semibold text-[#E0F2FE] light:text-[#C2185B]">{bookingConfirmed.date} at {bookingConfirmed.timeSlot}</span>
              </div>
              <div className="flex justify-between text-gray-300 light:text-slate-600">
                <span>Payment Mode:</span>
                <span className="font-semibold text-emerald-400">
                  {bookingConfirmed.paymentMethod === 'ONLINE_RAZORPAY' ? 'Paid Online (Razorpay 100%)' : 'Pay After Service (Salon Desk)'}
                </span>
              </div>
              <div className="flex justify-between text-gray-300 light:text-slate-600 pt-1.5 border-t border-[#2C0F27] light:border-slate-200">
                <span className="font-bold text-white light:text-slate-900">Total Amount:</span>
                <span className="font-black text-[#C2185B] font-mono text-base">
                  {formatCurrencyINR(bookingConfirmed.totalAmount)}
                </span>
              </div>
            </div>

            <Link
              href={`/booking-confirmation?ref=${bookingConfirmed.appointmentNumber}`}
              onClick={() => setBookingConfirmed(null)}
              className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <span>View Official Receipt & Confirmation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <Link
                href="/appointments"
                onClick={() => setBookingConfirmed(null)}
                className="py-3 px-4 rounded-full bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] text-white font-bold text-xs uppercase tracking-wider text-center shadow-md flex items-center justify-center gap-1.5 hover:scale-[1.02] transition-all"
              >
                <span>My Bookings</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setBookingConfirmed(null)}
                className="py-3 px-4 rounded-full biz-glass-panel text-white light:text-slate-900 text-xs font-semibold hover:border-[#E0F2FE] light:hover:border-[#C2185B] transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* End Main Content Sections */}
      </div>

      {/* =========================================================
          9. VIP SIGN-IN / AUTH PROMPT MODAL (Requirement 11)
          ========================================================= */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="biz-glass-panel rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 text-center shadow-2xl border border-[#C2185B]">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#E91E63] to-[#C2185B] text-white flex items-center justify-center mx-auto shadow-lg shadow-[#C2185B]/40">
              <Sparkles className="w-7 h-7" />
            </div>

            <div>
              <span className="text-[10px] text-[#E0F2FE] light:text-[#C2185B] font-bold uppercase tracking-widest block">VIP Suite Verification</span>
              <h3 className="text-xl font-serif font-bold text-white light:text-slate-900 mt-1">Sign In To Lock Your Appointment</h3>
              <p className="text-xs text-gray-300 light:text-slate-600 mt-1.5">
                Sign in with Google to sync live slot tracking with your VIP Dashboard, or continue directly as a Guest Client.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={async () => {
                  const ok = await loginWithGoogleFirebase();
                  if (ok) {
                    setShowAuthModal(false);
                    executeBooking();
                  }
                }}
                className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-neutral-100 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-3 transition-all shadow-md"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  executeBooking();
                }}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-md hover:opacity-95"
              >
                Proceed as VIP Guest Client
              </button>

              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="text-[11px] text-gray-400 hover:text-white transition-colors block mx-auto pt-1"
              >
                Cancel & Review Slot Details
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
