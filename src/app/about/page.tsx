'use client';

import React from 'react';
import Link from 'next/link';
import { Crown, Sparkles, Award, Shield, Heart } from 'lucide-react';
import HypotrochoidAnimation from '@/components/HypotrochoidAnimation';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      
      {/* Heritage Introduction with Canvas Animation */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
          <HypotrochoidAnimation variant="compact" size={110} speed={0.02} />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-10 h-10 rounded-full bg-[#C2185B] flex items-center justify-center text-white shadow-lg shadow-[#C2185B]/50">
              <Crown className="w-5 h-5 text-[#E0F2FE]" />
            </div>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full biz-glass-panel border border-[#C2185B]/40 light:border-pink-300 text-[#E0F2FE] light:text-[#C2185B] text-xs font-semibold uppercase tracking-wider">
          <Crown className="w-3.5 h-3.5 text-[#C2185B]" />
          <span>The RohitRoyal Legacy</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-serif font-bold text-white light:text-slate-900">
          Where Regal Tradition Meets <span className="raspberry-gradient">Modern Artistry</span>
        </h1>
        <p className="text-sm text-gray-300 light:text-slate-600 leading-relaxed">
          Founded under the vision of providing an uncompromising grooming sanctuary, RohitRoyal elevates everyday grooming into a transcendental luxury experience.
        </p>
      </div>

      {/* Philosophy Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 p-8 rounded-3xl space-y-4 shadow-lg">
          <Sparkles className="w-8 h-8 text-[#C2185B]" />
          <h3 className="text-lg font-serif font-bold text-white light:text-slate-900">Artisanal Craftsmanship</h3>
          <p className="text-xs text-gray-400 light:text-slate-600 leading-relaxed">
            Every barber and esthetician is hand-selected and trained in specialized cranial alignment, beard silhouette architecture, and holistic scalp therapy.
          </p>
        </div>

        <div className="bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 p-8 rounded-3xl space-y-4 shadow-lg">
          <Shield className="w-8 h-8 text-[#E0F2FE] light:text-[#C2185B]" />
          <h3 className="text-lg font-serif font-bold text-white light:text-slate-900">Hospital-Grade Sterilization</h3>
          <p className="text-xs text-gray-400 light:text-slate-600 leading-relaxed">
            Individual single-use sealed kits, UV autoclaved razor housings, and medical-grade organic preparations ensure total peace of mind.
          </p>
        </div>

        <div className="bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 p-8 rounded-3xl space-y-4 shadow-lg">
          <Award className="w-8 h-8 text-[#C2185B]" />
          <h3 className="text-lg font-serif font-bold text-white light:text-slate-900">Punctuality Guarantee</h3>
          <p className="text-xs text-gray-400 light:text-slate-600 leading-relaxed">
            Zero queueing. Our centralized management platform locks each slot exclusively for you with dedicated suites.
          </p>
        </div>
      </div>

      {/* Call to Action */}
      <div className="biz-glass-panel border border-[#2C0F27] light:border-pink-200 rounded-3xl p-10 text-center space-y-5 shadow-xl">
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white light:text-slate-900">
          Experience the Royal Touch Firsthand
        </h2>
        <p className="text-xs text-gray-400 light:text-slate-600 max-w-xl mx-auto">
          Reserve your private appointment today and discover our flagship salons across Delhi NCR.
        </p>
        <Link
          href="/salons"
          className="inline-block px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] border border-[#E0F2FE]/30 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#C2185B]/30 hover:opacity-90 transition-all"
        >
          Book Your Royal Experience
        </Link>
      </div>

    </div>
  );
}
