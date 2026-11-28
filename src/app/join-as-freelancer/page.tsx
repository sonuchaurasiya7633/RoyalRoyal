'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCMS } from '@/context/CMSContext';
import { useApp } from '@/context/AppContext';
import { FreelancerApplication, FreelancerCategory } from '@/types/cms';
import {
  Briefcase, Star, Clock, DollarSign, Shield, ChevronRight, Check,
  Upload, ArrowRight, Scissors, Sparkles, Heart, Palette, Zap
} from 'lucide-react';

const CATEGORIES: { key: FreelancerCategory; label: string; icon: React.ElementType; desc: string }[] = [
  { key: 'HAIRSTYLIST', label: 'Hairstylist', icon: Scissors, desc: 'Cuts, blowouts & styling' },
  { key: 'BARBER', label: 'Barber', icon: Scissors, desc: 'Fades, shaves & beard craft' },
  { key: 'MAKEUP_ARTIST', label: 'Makeup Artist', icon: Sparkles, desc: 'Editorial & occasion makeup' },
  { key: 'BRIDAL_MAKEUP_ARTIST', label: 'Bridal Specialist', icon: Heart, desc: 'Weddings & traditional looks' },
  { key: 'BEAUTICIAN', label: 'Beautician', icon: Star, desc: 'Full beauty treatments' },
  { key: 'NAIL_ARTIST', label: 'Nail Artist', icon: Zap, desc: 'Nail art & care' },
  { key: 'HAIR_COLOR_SPECIALIST', label: 'Colour Specialist', icon: Palette, desc: 'Balayage, highlights & colour' },
  { key: 'SKINCARE_PROFESSIONAL', label: 'Skincare Pro', icon: Sparkles, desc: 'Facials & skin therapy' },
  { key: 'GROOMING_SPECIALIST', label: 'Grooming Expert', icon: Scissors, desc: 'Premium grooming rituals' },
];

const BENEFITS = [
  { icon: DollarSign, title: 'Competitive Earnings', desc: 'Keep up to 80% of your service revenue. Transparent commission structure with weekly payouts.' },
  { icon: Clock, title: 'Flexible Schedule', desc: 'Work on your own terms. Set your availability, choose your clients, accept or decline requests.' },
  { icon: Shield, title: 'Verified Network', desc: 'Join a trusted network of verified professionals. All clients are vetted platform members.' },
  { icon: Star, title: 'Build Your Brand', desc: 'Get your own professional profile, portfolio showcase, and reviews to grow your reputation.' },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Apply', desc: 'Fill in your professional details, portfolio and preferences.' },
  { step: '02', title: 'Get Verified', desc: 'Our team reviews your application within 2–3 business days.' },
  { step: '03', title: 'Go Live', desc: 'Your profile goes live in the marketplace and you start receiving bookings.' },
  { step: '04', title: 'Earn & Grow', desc: 'Complete sessions, collect reviews, and withdraw your earnings weekly.' },
];

type FormStep = 1 | 2 | 3;

export default function JoinAsFreelancerPage() {
  const { currentUser } = useApp();
  const { submitFreelancerApplication } = useCMS();
  const [step, setStep] = useState<FormStep>(1);
  const [submitted, setSubmitted] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<FreelancerApplication | null>(null);
  const [form, setForm] = useState({
    fullName: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    profilePhoto: '',
    city: '',
    serviceLocations: [] as string[],
    serviceLocInput: '',
    category: 'HAIRSTYLIST' as FreelancerCategory,
    skills: [] as string[],
    skillInput: '',
    experience: '',
    bio: '',
    portfolioImages: [] as string[],
    portfolioInput: '',
    certificates: [] as string[],
    preferredHours: '',
    expectedPricing: '',
    homeService: false,
    salonService: true,
    termsAccepted: false,
  });

  const updateForm = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  const addToList = (listKey: string, inputKey: string) => {
    const val = (form as any)[inputKey].trim();
    if (!val) return;
    updateForm(listKey, [...(form as any)[listKey], val]);
    updateForm(inputKey, '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.termsAccepted) { alert('Please accept the terms and conditions.'); return; }
    if (!currentUser) { alert('Please log in to submit your application.'); return; }

    const app = submitFreelancerApplication({
      userId: currentUser.id,
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      profilePhoto: form.profilePhoto || `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
      city: form.city,
      serviceLocations: form.serviceLocations,
      category: form.category,
      skills: form.skills,
      experience: form.experience,
      bio: form.bio,
      portfolioImages: form.portfolioImages,
      certificates: form.certificates,
      preferredHours: form.preferredHours,
      expectedPricing: form.expectedPricing,
      homeService: form.homeService,
      salonService: form.salonService,
      termsAccepted: form.termsAccepted,
    });
    setSubmittedApp(app);
    setSubmitted(true);
  };

  if (submitted && submittedApp) {
    return (
      <div className="min-h-screen bg-[#070A0B] flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-emerald-400/15 flex items-center justify-center mx-auto">
            <Check className="w-10 h-10 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-2xl font-serif font-bold text-white">Application Submitted!</h2>
            <p className="text-gray-400 mt-2">Your application number is:</p>
            <p className="text-xl font-mono font-bold text-[#00D2FF] mt-1">{submittedApp.applicationNumber}</p>
          </div>
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-6 text-left space-y-3">
            <p className="text-xs text-gray-300">Our team will review your application within <strong className="text-white">2–3 business days</strong>. You will receive a notification once verified.</p>
            <p className="text-xs text-gray-400">Track your application status in your dashboard.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/dashboard" className="flex-1 py-3 rounded-xl bg-[#0066FF] text-white font-bold text-sm flex items-center justify-center gap-2">
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/freelancers" className="flex-1 py-3 rounded-xl bg-[#12181A] border border-[#202E33] text-gray-300 font-bold text-sm flex items-center justify-center">
              View Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070A0B] text-white">
      {/* Hero */}
      <section className="relative py-24 px-4 text-center overflow-hidden">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-[#0066FF]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#C2185B]/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="relative max-w-4xl mx-auto">
          <span className="text-[#00D2FF] text-xs font-bold tracking-[0.3em] uppercase mb-4 block">RohitRoyal Professional Network</span>
          <h1 className="text-4xl md:text-6xl font-serif font-black text-white leading-tight mb-6">
            Your Talent.<br />Your Schedule.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00D2FF] to-[#C2185B]">Your Growth.</span>
          </h1>
          <p className="text-gray-400 text-base md:text-lg max-w-2xl mx-auto mb-8">
            Join RRB Salon's professional network and grow your beauty and grooming career. Work with India's most discerning clientele.
          </p>
          <a href="#apply" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-[#0066FF] to-[#00D2FF] text-white font-bold text-sm shadow-xl hover:shadow-[#0066FF]/30 hover:scale-105 transition-all">
            Join as a Freelancer <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 px-4 max-w-6xl mx-auto">
        <h2 className="text-3xl font-serif font-bold text-center mb-12">Why Join Our Network?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {BENEFITS.map((b, i) => {
            const Icon = b.icon;
            return (
              <div key={i} className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-6 hover:border-[#0066FF]/30 transition-all">
                <div className="w-11 h-11 rounded-xl bg-[#0066FF]/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#00D2FF]" />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">{b.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 px-4 bg-[#0A0D0E]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-serif font-bold text-center mb-4">Professional Categories</h2>
          <p className="text-gray-400 text-center mb-12">We welcome expert professionals across all beauty and grooming disciplines.</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon;
              return (
                <div key={cat.key} className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-4 text-center hover:border-[#0066FF]/40 transition-all group">
                  <div className="w-10 h-10 rounded-xl bg-[#0066FF]/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-[#0066FF]/20 transition-all">
                    <Icon className="w-5 h-5 text-[#00D2FF]" />
                  </div>
                  <p className="text-xs font-bold text-white">{cat.label}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{cat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <h2 className="text-3xl font-serif font-bold text-center mb-12">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {HOW_IT_WORKS.map((step, i) => (
            <div key={i} className="text-center">
              <div className="text-4xl font-black text-[#0066FF]/30 mb-3">{step.step}</div>
              <h3 className="text-sm font-bold text-white mb-2">{step.title}</h3>
              <p className="text-xs text-gray-400">{step.desc}</p>
              {i < 3 && <ChevronRight className="w-5 h-5 text-gray-700 mx-auto mt-4 hidden md:block" />}
            </div>
          ))}
        </div>
      </section>

      {/* Commission Info */}
      <section className="py-16 px-4 bg-[#0A0D0E]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-serif font-bold mb-6">Transparent Commission Structure</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { tier: 'Starter', commission: '20%', earnings: '80%', desc: 'New freelancers joining the network' },
              { tier: 'Professional', commission: '15%', earnings: '85%', desc: 'After 50 completed bookings' },
              { tier: 'Elite', commission: '10%', earnings: '90%', desc: 'Top-rated freelancers with 4.8+ rating' },
            ].map((tier, i) => (
              <div key={i} className={`bg-[#0D1214] border ${i === 1 ? 'border-[#0066FF]/50' : 'border-[#1A2426]'} rounded-2xl p-6`}>
                {i === 1 && <div className="text-[10px] font-bold text-[#00D2FF] uppercase tracking-widest mb-2">Most Common</div>}
                <h3 className="text-base font-bold text-white mb-1">{tier.tier}</h3>
                <div className="text-3xl font-black text-[#00D2FF] mb-1">{tier.earnings}</div>
                <p className="text-xs text-gray-500 mb-3">you earn · {tier.commission} platform fee</p>
                <p className="text-xs text-gray-400">{tier.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section id="apply" className="py-20 px-4 max-w-3xl mx-auto">
        <h2 className="text-3xl font-serif font-bold text-center mb-4">Start Your Application</h2>
        <p className="text-gray-400 text-center mb-10">Complete the form below and our team will review it within 2–3 business days.</p>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {([1, 2, 3] as const).map(s => (
            <React.Fragment key={s}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${step >= s ? 'bg-[#0066FF] border-[#0066FF] text-white' : 'border-[#1A2426] text-gray-500'}`}>
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
              {s < 3 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-[#0066FF]' : 'bg-[#1A2426]'}`} />}
            </React.Fragment>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-8">
          {step === 1 && (
            <div className="space-y-5">
              <h3 className="text-base font-bold text-white mb-4">Personal Information</h3>
              {[
                { label: 'Full Name', key: 'fullName', type: 'text', required: true },
                { label: 'Email Address', key: 'email', type: 'email', required: true },
                { label: 'Phone Number', key: 'phone', type: 'tel', required: true },
                { label: 'Profile Photo URL', key: 'profilePhoto', type: 'url' },
                { label: 'City / Area', key: 'city', type: 'text', required: true },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">{f.label} {f.required && <span className="text-rose-400">*</span>}</label>
                  <input type={f.type} required={f.required} value={(form as any)[f.key]}
                    onChange={e => updateForm(f.key, e.target.value)}
                    className="w-full px-4 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Service Locations</label>
                <div className="flex gap-2">
                  <input value={form.serviceLocInput} onChange={e => updateForm('serviceLocInput', e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addToList('serviceLocations', 'serviceLocInput'))}
                    placeholder="Add area and press Enter"
                    className="flex-1 px-4 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600" />
                  <button type="button" onClick={() => addToList('serviceLocations', 'serviceLocInput')} className="px-4 py-3 rounded-xl bg-[#0066FF] text-white text-xs font-bold">Add</button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.serviceLocations.map((loc, i) => (
                    <span key={i} className="text-xs bg-[#0066FF]/15 text-[#00D2FF] px-3 py-1 rounded-full flex items-center gap-1.5">
                      {loc}
                      <button type="button" onClick={() => updateForm('serviceLocations', form.serviceLocations.filter((_, j) => j !== i))} className="text-gray-500 hover:text-white">×</button>
                    </span>
                  ))}
                </div>
              </div>
              <button type="button" onClick={() => setStep(2)} className="w-full py-3 rounded-xl bg-[#0066FF] text-white font-bold flex items-center justify-center gap-2">
                Next: Professional Details <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h3 className="text-base font-bold text-white mb-4">Professional Details</h3>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Professional Category <span className="text-rose-400">*</span></label>
                <select value={form.category} onChange={e => updateForm('category', e.target.value as FreelancerCategory)} required
                  className="w-full px-4 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF]">
                  {CATEGORIES.map(cat => <option key={cat.key} value={cat.key}>{cat.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Years of Experience <span className="text-rose-400">*</span></label>
                <input value={form.experience} onChange={e => updateForm('experience', e.target.value)} required placeholder="e.g. 5+ years"
                  className="w-full px-4 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Professional Bio <span className="text-rose-400">*</span></label>
                <textarea value={form.bio} onChange={e => updateForm('bio', e.target.value)} required rows={4}
                  placeholder="Tell us about your experience, style and what makes you unique..."
                  className="w-full px-4 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600 resize-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Skills & Specializations</label>
                <div className="flex gap-2">
                  <input value={form.skillInput} onChange={e => updateForm('skillInput', e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addToList('skills', 'skillInput'))}
                    placeholder="Add skill and press Enter"
                    className="flex-1 px-4 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600" />
                  <button type="button" onClick={() => addToList('skills', 'skillInput')} className="px-4 py-3 rounded-xl bg-[#0066FF] text-white text-xs font-bold">Add</button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.skills.map((s, i) => (
                    <span key={i} className="text-xs bg-[#12181A] border border-[#202E33] text-gray-300 px-3 py-1 rounded-full flex items-center gap-1.5">
                      {s} <button type="button" onClick={() => updateForm('skills', form.skills.filter((_, j) => j !== i))} className="text-gray-600 hover:text-white">×</button>
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Expected Pricing (per session)</label>
                <input value={form.expectedPricing} onChange={e => updateForm('expectedPricing', e.target.value)} placeholder="e.g. ₹500 – ₹2000 per session"
                  className="w-full px-4 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Preferred Working Hours</label>
                <input value={form.preferredHours} onChange={e => updateForm('preferredHours', e.target.value)} placeholder="e.g. Mon–Sat, 10 AM – 7 PM"
                  className="w-full px-4 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600" />
              </div>
              <div className="flex gap-6">
                {[
                  { key: 'homeService', label: 'Available for Home Service' },
                  { key: 'salonService', label: 'Available at Salon' },
                ].map(opt => (
                  <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                    <div onClick={() => updateForm(opt.key, !(form as any)[opt.key])} className={`w-10 h-5 rounded-full transition-colors ${(form as any)[opt.key] ? 'bg-[#0066FF]' : 'bg-gray-700'} relative cursor-pointer`}>
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${(form as any)[opt.key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </div>
                    <span className="text-xs text-gray-300">{opt.label}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="px-6 py-3 rounded-xl bg-[#12181A] border border-[#202E33] text-gray-300 font-bold text-sm">← Back</button>
                <button type="button" onClick={() => setStep(3)} className="flex-1 py-3 rounded-xl bg-[#0066FF] text-white font-bold flex items-center justify-center gap-2">
                  Next: Portfolio <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h3 className="text-base font-bold text-white mb-4">Portfolio & Submit</h3>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Portfolio Image URLs</label>
                <div className="flex gap-2">
                  <input value={form.portfolioInput} onChange={e => updateForm('portfolioInput', e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addToList('portfolioImages', 'portfolioInput'))}
                    placeholder="Paste image URL and press Enter"
                    className="flex-1 px-4 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600" />
                  <button type="button" onClick={() => addToList('portfolioImages', 'portfolioInput')} className="px-4 py-3 rounded-xl bg-[#0066FF] text-white text-xs font-bold">Add</button>
                </div>
                {form.portfolioImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    {form.portfolioImages.map((url, i) => (
                      <div key={i} className="relative">
                        <img src={url} alt={`Portfolio Preview ${i + 1}`} className="w-full h-20 object-cover rounded-lg" />
                        <button type="button" onClick={() => updateForm('portfolioImages', form.portfolioImages.filter((_, j) => j !== i))}
                          className="absolute top-1 right-1 w-5 h-5 bg-black/70 rounded-full text-white text-xs flex items-center justify-center hover:bg-rose-500">×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="bg-[#0066FF]/5 border border-[#0066FF]/20 rounded-xl p-4">
                <h4 className="text-xs font-bold text-[#00D2FF] mb-2">Terms & Conditions</h4>
                <p className="text-xs text-gray-400 leading-relaxed mb-3">
                  By submitting, you confirm that all information provided is accurate and complete. You agree to RohitRoyal's freelancer code of conduct, service standards, and commission structure. The platform reserves the right to approve, reject, or suspend accounts based on performance and conduct reviews.
                </p>
                <label className="flex items-start gap-3 cursor-pointer">
                  <div onClick={() => updateForm('termsAccepted', !form.termsAccepted)}
                    className={`w-5 h-5 rounded border-2 mt-0.5 flex items-center justify-center transition-colors shrink-0 ${form.termsAccepted ? 'bg-[#0066FF] border-[#0066FF]' : 'border-[#202E33]'}`}>
                    {form.termsAccepted && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span className="text-xs text-gray-300">I agree to the Terms & Conditions and confirm all information is accurate.</span>
                </label>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="px-6 py-3 rounded-xl bg-[#12181A] border border-[#202E33] text-gray-300 font-bold text-sm">← Back</button>
                <button type="submit" disabled={!form.termsAccepted}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#00D2FF] text-white font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl hover:shadow-[#0066FF]/20 transition-all">
                  <Briefcase className="w-4 h-4" /> Submit Application
                </button>
              </div>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
