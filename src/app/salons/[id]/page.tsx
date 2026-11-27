'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { formatCurrencyINR, TIME_SLOTS } from '@/lib/utils';
import { launchRazorpayCheckout } from '@/lib/razorpay';
import { SalonService } from '@/types';
import {
  MapPin, Clock, Phone, Mail, Star, Shield, Check, Calendar,
  CreditCard, Sparkles, ChevronRight, AlertCircle, ArrowLeft,
  CheckCircle2, AlertTriangle, ShieldCheck
} from 'lucide-react';
import Link from 'next/link';
import HypotrochoidAnimation from '@/components/HypotrochoidAnimation';

export default function SalonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const salonId = params.id as string;
  const { salons, getSalonServices, currentUser, createAppointment, reviews, addReview } = useApp();

  const salon = salons.find(s => s.id === salonId);
  const services = getSalonServices(salonId);
  const salonReviews = reviews.filter(r => r.salonId === salonId);

  // Booking Flow State
  const [selectedServices, setSelectedServices] = useState<SalonService[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('11:00 AM');
  const [paymentMethod, setPaymentMethod] = useState<'TOKEN_ADVANCE' | 'ONLINE_RAZORPAY' | 'PAY_AT_SALON'>('TOKEN_ADVANCE');
  const [specialNotes, setSpecialNotes] = useState<string>('');
  const [customerName, setCustomerName] = useState(currentUser?.name || 'Sonu Kumar');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '+91 98765 43210');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || 'customer@rohitroyal.com');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccessModal, setBookingSuccessModal] = useState<any>(null);

  // Review submission state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  if (!salon) {
    return (
      <div className="max-w-4xl mx-auto py-24 text-center space-y-4">
        <h2 className="text-2xl font-serif font-bold text-white">Salon Not Found</h2>
        <p className="text-gray-400 text-sm">The requested salon could not be located or may be pending approval.</p>
        <Link href="/salons" className="inline-block px-4 py-2 bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white font-bold text-xs uppercase rounded-lg shadow-md">
          Back to Salons
        </Link>
      </div>
    );
  }

  const toggleSelectService = (srv: SalonService) => {
    if (selectedServices.some(s => s.id === srv.id)) {
      setSelectedServices(selectedServices.filter(s => s.id !== srv.id));
    } else {
      setSelectedServices([...selectedServices, srv]);
    }
  };

  const totalAmount = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0);

  const handleBookingConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedServices.length === 0) {
      alert('Please select at least one service to proceed with booking.');
      return;
    }

    setIsSubmitting(true);

    const isOnlinePay = paymentMethod === 'ONLINE_RAZORPAY' || paymentMethod === 'TOKEN_ADVANCE';
    const tokenAmount = Math.min(200, totalAmount);
    const amountToCharge = paymentMethod === 'TOKEN_ADVANCE' ? tokenAmount : totalAmount;
    const balanceDue = paymentMethod === 'TOKEN_ADVANCE' ? Math.max(0, totalAmount - tokenAmount) : 0;

    if (isOnlinePay) {
      try {
        await launchRazorpayCheckout({
          amount: amountToCharge,
          customerName,
          customerEmail,
          customerPhone,
          salonName: salon.name,
          servicesDescription: paymentMethod === 'TOKEN_ADVANCE'
            ? `${selectedServices.map(s => s.name).join(', ')} (Token Advance ₹${tokenAmount}, Balance ₹${balanceDue} at salon)`
            : selectedServices.map(s => s.name).join(', '),
          onSuccess: (paymentDetails) => {
            const bookedUserId = currentUser ? currentUser.id : 'guest-cust';
            const bookedData = {
              salonId: salon.id,
              salonName: salon.name,
              salonAddress: salon.address,
              salonPhone: salon.phone,
              userId: bookedUserId,
              customerName,
              customerEmail,
              customerPhone,
              date: selectedDate,
              timeSlot: selectedTimeSlot,
              services: selectedServices.map(s => ({
                serviceId: s.id,
                name: s.name,
                price: s.price,
                durationMinutes: s.durationMinutes
              })),
              totalAmount,
              tokenAmount: paymentMethod === 'TOKEN_ADVANCE' ? tokenAmount : 0,
              balanceDue,
              status: 'CONFIRMED' as const,
              paymentStatus: (paymentMethod === 'TOKEN_ADVANCE' ? 'PARTIALLY_PAID' : 'PAID') as any,
              paymentMethod,
              razorpayOrderId: paymentDetails.razorpayOrderId || `order_RR_${Date.now().toString(36)}`,
              razorpayPaymentId: paymentDetails.razorpayPaymentId,
              specialNotes
            };

            const created = createAppointment(bookedData);

            // Notify backend API to emit SSE alert & ring notification bell continuously
            fetch('/api/bookings', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                customerName,
                customerEmail,
                customerPhone,
                serviceName: selectedServices.map(s => s.name).join(', '),
                price: totalAmount,
                tokenAmount: paymentMethod === 'TOKEN_ADVANCE' ? tokenAmount : 0,
                balanceDue,
                date: selectedDate,
                time: selectedTimeSlot,
                stylist: 'Rohit Sharma (Master Artisan)',
                paymentMethod,
                customerNotes: specialNotes
              })
            }).catch(() => {});

            setIsSubmitting(false);
            setBookingSuccessModal(created);
          },
          onFailure: (err) => {
            setIsSubmitting(false);
            console.error('Razorpay payment error:', err);
            alert(err?.message || 'Razorpay checkout encountered an issue.');
          }
        });
      } catch (err: any) {
        setIsSubmitting(false);
        console.error('Razorpay launch failed:', err);
        alert('Could not start Razorpay payment. Please try again.');
      }
    } else {
      // Pay at salon
      const bookedUserId = currentUser ? currentUser.id : 'guest-cust';
      const bookedData = {
        salonId: salon.id,
        salonName: salon.name,
        salonAddress: salon.address,
        salonPhone: salon.phone,
        userId: bookedUserId,
        customerName,
        customerEmail,
        customerPhone,
        date: selectedDate,
        timeSlot: selectedTimeSlot,
        services: selectedServices.map(s => ({
          serviceId: s.id,
          name: s.name,
          price: s.price,
          durationMinutes: s.durationMinutes
        })),
        totalAmount,
        status: 'CONFIRMED' as const,
        paymentStatus: 'PENDING' as const,
        paymentMethod: 'PAY_AT_SALON' as const,
        specialNotes
      };

      const created = createAppointment(bookedData);

      // Notify backend API to emit SSE alert & ring notification bell continuously
      fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          serviceName: selectedServices.map(s => s.name).join(', '),
          price: totalAmount,
          date: selectedDate,
          time: selectedTimeSlot,
          stylist: 'Rohit Sharma (Master Artisan)',
          paymentMethod: 'PAY_AT_SALON',
          customerNotes: specialNotes
        })
      }).catch(() => {});

      setIsSubmitting(false);
      setBookingSuccessModal(created);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    const revUserId = currentUser ? currentUser.id : 'guest-rev';
    const revCustName = currentUser ? currentUser.name : 'Verified Customer';

    addReview({
      salonId: salon.id,
      appointmentId: 'apt-client-rev',
      userId: revUserId,
      customerName: revCustName,
      rating: reviewRating,
      comment: reviewComment
    });

    setReviewComment('');
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Navigation Breadcrumb */}
      <Link href="/salons" className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-[#E0F2FE] transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to All Salons</span>
      </Link>

      {/* Salon Banner & Header */}
      <div className="relative rounded-3xl overflow-hidden border border-[#202E33] shadow-2xl">
        <div className="h-72 sm:h-96 w-full relative">
          <img
            src={salon.bannerImage}
            alt={salon.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F10] via-[#0B0F10]/60 to-transparent" />
        </div>

        <div className="absolute bottom-6 left-6 right-6 flex flex-col md:flex-row md:items-end justify-between gap-4 keep-white">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Certified RohitRoyal Partner Salon</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white">
              {salon.name}
            </h1>
            <p className="text-xs sm:text-sm text-gray-300 line-clamp-2">
              {salon.tagline}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#12181A]/90 backdrop-blur-md px-4 py-2 rounded-xl border border-[#202E33] text-right">
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#C2185B]">
                <Star className="w-4 h-4 fill-[#C2185B]" />
                <span className="text-white">{salon.rating} / 5.0</span>
              </div>
              <div className="text-[11px] text-gray-400">{salon.totalReviews} verified reviews</div>
            </div>
          </div>
        </div>
      </div>

      {/* Salon Overview & Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Salon Specs, Timings & Services */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* About & Features */}
          <div className="bg-[#12181A] light:bg-white border border-[#202E33] light:border-pink-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl">
            <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Salon Ambiance & Heritage</h2>
            <p className="text-xs sm:text-sm text-gray-300 light:text-slate-600 leading-relaxed">
              {salon.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#1C262A] light:border-pink-100 text-xs">
              <div className="flex items-start gap-2.5 text-gray-300 light:text-slate-700">
                <MapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white light:text-slate-900">Address & District:</span>
                  <span>{salon.address}, {salon.city} - {salon.zipCode}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-gray-300 light:text-slate-700">
                <Clock className="w-4 h-4 text-[#C2185B] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white light:text-slate-900">Operational Hours:</span>
                  <span>{salon.openingHours} ({salon.openDays.join(', ')})</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-gray-300 light:text-slate-700">
                <Phone className="w-4 h-4 text-gray-400 light:text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white light:text-slate-900">Contact Desk:</span>
                  <span>{salon.phone}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-gray-300 light:text-slate-700">
                <Mail className="w-4 h-4 text-gray-400 light:text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white light:text-slate-900">Official Email:</span>
                  <span>{salon.email}</span>
                </div>
              </div>
            </div>

            {/* Google Maps External Direction */}
            <div className="pt-2">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(salon.name + ' ' + salon.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Open in Google Maps for Navigation</span>
              </a>
            </div>
          </div>

          {/* Interactive Services Menu */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[#C2185B] text-xs font-bold uppercase tracking-wider">A La Carte Menu</span>
                <h2 className="text-2xl font-serif font-bold text-white light:text-slate-900">Select Services for Your Booking</h2>
              </div>
              <span className="text-xs text-gray-400 light:text-slate-500">
                {selectedServices.length} Selected
              </span>
            </div>

            {services.length === 0 ? (
              <div className="bg-[#12181A] light:bg-white border border-[#202E33] light:border-pink-200 rounded-2xl p-8 text-center text-gray-400 light:text-slate-500 text-xs">
                No active services cataloged for this location currently.
              </div>
            ) : (
              <div className="space-y-4">
                {services.map((service) => {
                  const isSelected = selectedServices.some(s => s.id === service.id);
                  return (
                    <div
                      key={service.id}
                      onClick={() => toggleSelectService(service)}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                        isSelected
                          ? 'bg-[#162520] light:bg-emerald-50/80 border-emerald-500 shadow-md shadow-emerald-950/20'
                          : 'bg-[#12181A] light:bg-white border-[#202E33] light:border-pink-200 hover:border-[#C2185B]/40 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={service.image}
                          alt={service.name}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="space-y-1">
                          <h4 className="text-sm font-serif font-bold text-white light:text-slate-900">
                            {service.name}
                          </h4>
                          <p className="text-xs text-gray-400 light:text-slate-600 line-clamp-1">
                            {service.description}
                          </p>
                          <div className="flex items-center gap-3 text-[11px] text-gray-400 light:text-slate-500 pt-1">
                            <span className="flex items-center gap-1 text-[#C2185B] font-medium">
                              <Clock className="w-3 h-3" />
                              {service.durationMinutes} Minutes
                            </span>
                            <span>•</span>
                            <span className="text-emerald-500 font-medium">Single-Use Hygiene Kit Included</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 shrink-0">
                        <div className="text-right">
                          <div className="text-base font-bold text-[#C2185B]">
                            {formatCurrencyINR(service.price)}
                          </div>
                        </div>

                        <div className={`w-6 h-6 rounded-md flex items-center justify-center border transition-all ${
                          isSelected
                            ? 'bg-emerald-500 border-emerald-400 text-white'
                            : 'bg-[#0B0F10] light:bg-slate-100 border-[#202E33] light:border-slate-300'
                        }`}>
                          {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reviews & Testimonials Section */}
          <div className="bg-[#12181A] border border-[#202E33] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[#C2185B] text-xs font-bold uppercase tracking-wider">Client Feedback</span>
                <h3 className="text-xl font-serif font-bold text-white">Verified Customer Experiences</h3>
              </div>
              <div className="flex items-center gap-1 text-[#C2185B] font-bold text-sm">
                <Star className="w-4 h-4 fill-[#C2185B]" />
                <span>{salon.rating} Rating</span>
              </div>
            </div>

            <div className="space-y-4">
              {salonReviews.map(r => (
                <div key={r.id} className="p-4 rounded-xl bg-[#0B0F10] border border-[#202E33] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">{r.customerName}</span>
                    <div className="flex text-[#C2185B]">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-[#C2185B]" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">{r.comment}</p>
                </div>
              ))}
            </div>

            {/* Leave a review form */}
            <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-[#1C262A] space-y-3">
              <span className="text-xs font-semibold text-gray-300 block">Add Your Feedback</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Rating:</span>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="bg-[#0B0F10] border border-[#202E33] text-xs text-white rounded px-2 py-1"
                >
                  <option value={5}>5 Stars - Regal & Flawless</option>
                  <option value={4}>4 Stars - Very Good</option>
                  <option value={3}>3 Stars - Satisfactory</option>
                  <option value={2}>2 Stars - Needs Improvement</option>
                  <option value={1}>1 Star - Unsatisfactory</option>
                </select>
              </div>

              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your grooming experience at this salon..."
                rows={2}
                className="w-full p-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#C2185B]"
              />

              {reviewSubmitted && (
                <p className="text-xs text-emerald-400">Thank you! Your feedback has been recorded.</p>
              )}

              <button
                type="submit"
                className="px-4 py-2 bg-[#202E33] hover:bg-[#C2185B] hover:text-black transition-colors rounded-lg text-xs font-semibold text-white"
              >
                Post Review
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Appointment Booking Sticky Checkout Card */}
        <div>
          <div className="sticky top-28 bg-[#12181A] light:bg-white border border-[#202E33] light:border-pink-200 rounded-2xl p-6 sm:p-7 space-y-6 shadow-2xl">
            <div className="space-y-1 border-b border-[#1C262A] light:border-pink-100 pb-4">
              <span className="text-emerald-500 font-bold uppercase tracking-wider text-[11px]">Instant Reservation</span>
              <h3 className="text-lg font-serif font-bold text-white light:text-slate-900">Book Appointment</h3>
              <p className="text-xs text-gray-400 light:text-slate-500">No overlapping slots guaranteed.</p>
            </div>

            <form onSubmit={handleBookingConfirm} className="space-y-5">
              
              {/* Date Selection */}
              <div>
                <label className="block text-xs font-medium text-gray-300 light:text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C2185B]" />
                  <span>Appointment Date</span>
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#0B0F10] light:bg-slate-50 border border-[#202E33] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B]"
                />
              </div>

              {/* Time Slot Selection */}
              <div>
                <label className="block text-xs font-medium text-gray-300 light:text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Preferred Time Slot</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TIME_SLOTS.slice(0, 9).map(slot => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => setSelectedTimeSlot(slot)}
                      className={`py-2 px-1 text-[11px] font-medium rounded-lg border text-center transition-all ${
                        selectedTimeSlot === slot
                          ? 'bg-[#C2185B] border-[#C2185B] text-white font-bold shadow-md'
                          : 'bg-[#0B0F10] light:bg-slate-100 border-[#202E33] light:border-slate-300 text-gray-300 light:text-slate-700 hover:border-[#C2185B]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer Contact Details */}
              <div className="space-y-3 pt-2 border-t border-[#1C262A] light:border-pink-100">
                <div>
                  <label className="block text-xs text-gray-400 light:text-slate-600 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-[#0B0F10] light:bg-slate-50 border border-[#202E33] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 light:text-slate-600 mb-1">Phone Number (For OTP / SMS confirmation)</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-[#0B0F10] light:bg-slate-50 border border-[#202E33] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 light:text-slate-600 mb-1">Stylist Notes / Instructions (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Scissor cut only, sensitive skin"
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0F10] light:bg-slate-50 border border-[#202E33] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 placeholder-gray-500 focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
              </div>

              {/* Payment Method Selection (Requirement 4) */}
              <div className="space-y-2 pt-2 border-t border-[#1C262A] light:border-pink-100">
                <label className="block text-xs font-medium text-gray-300 light:text-slate-700">Payment Gateway</label>
                
                {/* 1. Token Advance */}
                <div
                  onClick={() => setPaymentMethod('TOKEN_ADVANCE')}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === 'TOKEN_ADVANCE'
                      ? 'bg-[#C2185B]/20 light:bg-pink-50 border-[#C2185B] text-white light:text-slate-900 shadow-sm'
                      : 'bg-[#0B0F10] light:bg-slate-50 border-[#202E33] light:border-slate-200 text-gray-400 light:text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <Sparkles className="w-4 h-4 text-[#C2185B]" />
                    <div>
                      <span className="font-semibold block text-white light:text-slate-900">
                        1. Token Advance (₹{Math.min(200, totalAmount)} Now)
                      </span>
                      <span className="text-[10px] text-gray-400 light:text-slate-500">
                        Pay advance token online, pay balance ₹{Math.max(0, totalAmount - Math.min(200, totalAmount))} at salon
                      </span>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    paymentMethod === 'TOKEN_ADVANCE' ? 'border-[#C2185B] bg-[#C2185B]' : 'border-gray-500'
                  }`}>
                    {paymentMethod === 'TOKEN_ADVANCE' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </div>

                {/* 2. Full Online Razorpay */}
                <div
                  onClick={() => setPaymentMethod('ONLINE_RAZORPAY')}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === 'ONLINE_RAZORPAY'
                      ? 'bg-emerald-950/60 light:bg-emerald-50 border-emerald-500 text-white light:text-slate-900 shadow-sm'
                      : 'bg-[#0B0F10] light:bg-slate-50 border-[#202E33] light:border-slate-200 text-gray-400 light:text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <CreditCard className="w-4 h-4 text-emerald-500" />
                    <div>
                      <span className="font-semibold block text-white light:text-slate-900">2. Full Online Razorpay</span>
                      <span className="text-[10px] text-gray-400 light:text-slate-500">Pay full ₹{totalAmount} via UPI, Cards, NetBanking</span>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    paymentMethod === 'ONLINE_RAZORPAY' ? 'border-emerald-500 bg-emerald-500' : 'border-gray-500'
                  }`}>
                    {paymentMethod === 'ONLINE_RAZORPAY' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </div>

                {/* 3. Pay At Salon Desk */}
                <div
                  onClick={() => setPaymentMethod('PAY_AT_SALON')}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === 'PAY_AT_SALON'
                      ? 'bg-blue-950/60 light:bg-blue-50 border-blue-500 text-white light:text-slate-900 shadow-sm'
                      : 'bg-[#0B0F10] light:bg-slate-50 border-[#202E33] light:border-slate-200 text-gray-400 light:text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <Clock className="w-4 h-4 text-blue-400" />
                    <div>
                      <span className="font-semibold block text-white light:text-slate-900">3. Pay At Salon Desk</span>
                      <span className="text-[10px] text-gray-400 light:text-slate-500">Cash, POS or UPI after grooming</span>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    paymentMethod === 'PAY_AT_SALON' ? 'border-blue-500 bg-blue-500' : 'border-gray-500'
                  }`}>
                    {paymentMethod === 'PAY_AT_SALON' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </div>
              </div>

              {/* Order Summary Calculations */}
              <div className="bg-[#0B0F10] light:bg-slate-50 border border-[#202E33] light:border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between text-gray-400 light:text-slate-500">
                  <span>Selected Services:</span>
                  <span className="text-white light:text-slate-900 font-medium">{selectedServices.length}</span>
                </div>
                <div className="flex justify-between text-gray-400 light:text-slate-500">
                  <span>Due Right Now:</span>
                  <span className="font-bold text-[#00D2FF]">
                    {formatCurrencyINR(paymentMethod === 'TOKEN_ADVANCE' ? Math.min(200, totalAmount) : paymentMethod === 'ONLINE_RAZORPAY' ? totalAmount : 0)}
                  </span>
                </div>
                {paymentMethod === 'TOKEN_ADVANCE' && (
                  <div className="flex justify-between text-amber-400 font-bold">
                    <span>Balance at Salon Desk:</span>
                    <span>{formatCurrencyINR(Math.max(0, totalAmount - Math.min(200, totalAmount)))}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-400 light:text-slate-500">
                  <span>Estimated Duration:</span>
                  <span className="text-white light:text-slate-900 font-medium">{totalDuration} mins</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#1C262A] light:border-slate-200 text-sm font-bold text-white light:text-slate-900">
                  <span>Total Amount:</span>
                  <span className="text-[#C2185B] font-extrabold">{formatCurrencyINR(totalAmount)}</span>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting || selectedServices.length === 0}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] border border-[#E0F2FE]/30 text-white font-bold text-xs uppercase tracking-wider hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#C2185B]/30"
              >
                {isSubmitting ? (
                  <span>Securing Royal Reservation...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-white" />
                    <span>Confirm & Book Appointment</span>
                  </>
                )}
              </button>

              <p className="text-[10px] text-gray-500 light:text-slate-500 text-center leading-normal">
                By booking, you agree to RohitRoyal cancellation policies. Free cancellation available up to 2 hours before the scheduled appointment.
              </p>
            </form>
          </div>
        </div>

      </div>

      {/* Booking Success Modal */}
      {bookingSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#12181A] border border-[#C2185B] rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
            <div className="w-14 h-14 rounded-full bg-emerald-950 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="text-center space-y-1">
              <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">Booking Confirmed</span>
              <h3 className="text-2xl font-serif font-bold text-white">Your Royal Chair is Reserved</h3>
              <p className="text-xs text-gray-400">
                Appointment Reference: <span className="text-[#C2185B] font-semibold">{bookingSuccessModal.appointmentNumber}</span>
              </p>
            </div>

            <div className="bg-[#0B0F10] border border-[#202E33] rounded-2xl p-4 space-y-2.5 text-xs">
              <div className="flex justify-between text-gray-300">
                <span className="text-gray-500">Salon:</span>
                <span className="font-semibold text-white">{bookingSuccessModal.salonName}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span className="text-gray-500">Date & Slot:</span>
                <span className="text-[#C2185B] font-semibold">{bookingSuccessModal.date} at {bookingSuccessModal.timeSlot}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span className="text-gray-500">Amount & Mode:</span>
                <span className="text-emerald-400 font-semibold">{formatCurrencyINR(bookingSuccessModal.totalAmount)} ({bookingSuccessModal.paymentMethod === 'ONLINE_RAZORPAY' ? 'Razorpay Paid' : 'Pay at Salon'})</span>
              </div>
              {bookingSuccessModal.razorpayPaymentId && (
                <div className="flex justify-between text-gray-300">
                  <span className="text-gray-500">Razorpay Ref:</span>
                  <span className="font-mono text-gray-300">{bookingSuccessModal.razorpayPaymentId}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Link
                href="/appointments"
                className="flex-1 py-3 text-center bg-[#C2185B] hover:bg-[#880E4F] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
              >
                Go To My Appointments
              </Link>
              <button
                onClick={() => setBookingSuccessModal(null)}
                className="px-4 py-3 bg-[#202E33] text-gray-300 text-xs rounded-xl hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
