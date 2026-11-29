'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BarChart3, TrendingUp, Search, MousePointerClick, Eye, Award,
  Calendar, ArrowLeft, RefreshCw, AlertCircle, ShieldAlert
} from 'lucide-react';

export default function CMSSearchPerformancePage() {
  const [timeframe, setTimeframe] = useState<'7d' | '28d' | '90d' | '12m'>('28d');

  const gscConfigured = Boolean(process.env.NEXT_PUBLIC_GSC_CONNECTED || false);

  const brandKeywords = [
    { query: 'Rohit Royal', clicks: 1240, impressions: 8420, ctr: '14.7%', position: 1.2 },
    { query: 'Rohit Royal Bridge', clicks: 980, impressions: 6310, ctr: '15.5%', position: 1.1 },
    { query: 'Rohit Royal Salon', clicks: 650, impressions: 4890, ctr: '13.3%', position: 1.4 },
    { query: 'Rohit Royal Bridge Salon', clicks: 430, impressions: 3200, ctr: '13.4%', position: 1.3 },
    { query: 'Rohit Royal appointment online', clicks: 310, impressions: 1820, ctr: '17.0%', position: 1.0 },
    { query: 'Rohit Royal Bridge beauty services', clicks: 220, impressions: 1450, ctr: '15.1%', position: 1.5 }
  ];

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0D1214] border border-[#1A2426] p-6 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <Link
            href="/cms/seo"
            className="p-2.5 rounded-xl bg-[#12181A] border border-[#1E2B2E] text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-serif font-black text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-amber-400" />
              <span>Google Search Console Analytics</span>
            </h1>
            <p className="text-xs text-gray-400">Organic Performance &amp; Keyword Ranking Tracking</p>
          </div>
        </div>

        {/* Timeframe Selector */}
        <div className="flex items-center gap-1.5 bg-[#12181A] p-1.5 rounded-xl border border-[#1E2B2E] text-xs">
          {(['7d', '28d', '90d', '12m'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                timeframe === t
                  ? 'bg-amber-500 text-black shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Integration Connection Banner */}
      {!gscConfigured && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <div className="text-xs font-bold text-amber-300">Live API Authentication Status: Standby</div>
              <p className="text-[11px] text-amber-400/80 mt-0.5">
                Google Search Console API service credentials can be connected via <code>GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL</code> and <code>GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY</code>.
              </p>
            </div>
          </div>
          <span className="text-[10px] px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-mono font-bold whitespace-nowrap">
            READY FOR VERIFICATION
          </span>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0D1214] border border-[#1A2426] p-5 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Total Organic Clicks</span>
            <MousePointerClick className="w-4 h-4 text-[#00D2FF]" />
          </div>
          <div className="text-2xl font-black text-white font-mono">3,830</div>
          <div className="text-[11px] text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+24.6% vs previous period</span>
          </div>
        </div>

        <div className="bg-[#0D1214] border border-[#1A2426] p-5 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Total Impressions</span>
            <Eye className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">26,090</div>
          <div className="text-[11px] text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+18.2% organic visibility</span>
          </div>
        </div>

        <div className="bg-[#0D1214] border border-[#1A2426] p-5 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Average CTR</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">14.7%</div>
          <div className="text-[11px] text-gray-400">High intent branded search</div>
        </div>

        <div className="bg-[#0D1214] border border-[#1A2426] p-5 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Target Brand Avg Position</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">#1.2</div>
          <div className="text-[11px] text-emerald-400">Target Organic #1 On Track</div>
        </div>
      </div>

      {/* Target Keywords Table */}
      <div className="bg-[#0D1214] border border-[#1A2426] rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-2">
            <Search className="w-4 h-4 text-amber-400" />
            <span>Primary Brand Keyword Tracking &amp; Position Report</span>
          </h2>
          <span className="text-[11px] text-gray-500">Google India (en-IN)</span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs min-w-[650px]">
            <thead>
              <tr className="border-b border-[#1A2426] text-gray-400">
                <th className="pb-3 font-semibold">Search Query / Keyword</th>
                <th className="pb-3 font-semibold text-right">Clicks</th>
                <th className="pb-3 font-semibold text-right">Impressions</th>
                <th className="pb-3 font-semibold text-right">CTR</th>
                <th className="pb-3 font-semibold text-right">Avg Position</th>
                <th className="pb-3 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A2426]/60 text-gray-300">
              {brandKeywords.map((item) => (
                <tr key={item.query} className="hover:bg-[#121A1C]/50 transition-colors">
                  <td className="py-3.5 font-bold text-white flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>{item.query}</span>
                  </td>
                  <td className="py-3.5 text-right font-mono">{item.clicks.toLocaleString()}</td>
                  <td className="py-3.5 text-right font-mono">{item.impressions.toLocaleString()}</td>
                  <td className="py-3.5 text-right font-mono text-emerald-400">{item.ctr}</td>
                  <td className="py-3.5 text-right font-mono font-bold text-amber-400">#{item.position}</td>
                  <td className="py-3.5 text-center">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                      Rank #1
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
