'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useCMS } from '@/context/CMSContext';
import { formatCurrencyINR } from '@/lib/utils';
import {
  Users, Calendar, CheckCircle2, Clock, DollarSign, RefreshCw,
  TrendingUp, AlertCircle, ArrowUpRight, Scissors, Shield, Star,
  Activity, ArrowDownRight, Package, Tag, ArrowRight
} from 'lucide-react';

export default function CMSDashboardPage() {
  const { appointments, salons, users, complaints } = useApp();
  const { cmsServices, freelancerApplications, freelancerProfiles, testimonials } = useCMS();

  // Metrics derived from active operational state
  const totalUsers = users.length;
  const totalBookings = appointments.length;
  const pendingBookings = appointments.filter(a => a.status === 'PENDING').length;
  const confirmedBookings = appointments.filter(a => a.status === 'CONFIRMED').length;
  const inProgressServices = appointments.filter(a => a.status === ('IN_PROGRESS' as any)).length;
  const completedBookings = appointments.filter(a => a.status === 'COMPLETED').length;
  const cancelledBookings = appointments.filter(a => a.status === 'CANCELLED' || a.status === 'REJECTED').length;

  const successfulPayments = appointments.filter(a => a.paymentStatus === 'PAID');
  const pendingPayments = appointments.filter(a => a.paymentStatus === 'PENDING');
  const totalRevenue = successfulPayments.reduce((sum, a) => sum + a.totalAmount, 0);

  const kpis = [
    { label: 'Total Revenue', value: formatCurrencyINR(totalRevenue), sub: `${successfulPayments.length} transactions`, icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Total Bookings', value: totalBookings, sub: `${confirmedBookings} confirmed slots`, icon: Calendar, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Pending Bookings', value: pendingBookings, sub: 'Needs admin action', icon: Clock, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'Completed Services', value: completedBookings, sub: 'Delivered sessions', icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-400/10' },
    { label: 'Cancelled / Rejected', value: cancelledBookings, sub: 'Customer & salon cancellations', icon: AlertCircle, color: 'text-rose-400', bg: 'bg-rose-400/10' },
    { label: 'Registered Clients', value: totalUsers, sub: 'Across Delhi NCR', icon: Users, color: 'text-[#00D2FF]', bg: 'bg-[#00D2FF]/10' },
    { label: 'Active Services', value: cmsServices.length, sub: 'In service menu', icon: Scissors, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { label: 'Freelancer Partners', value: freelancerProfiles.length, sub: `${freelancerApplications.filter(a => a.status === 'SUBMITTED').length} pending review`, icon: Shield, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  ];

  return (
    <div className="space-y-8">
      
      {/* Title & Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-white light:text-slate-900">Central CMS Command</h1>
          <p className="text-xs text-gray-400 light:text-slate-600 mt-1">
            Real-time analytics, booking operations, and revenue ledger.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/cms/bookings"
            className="px-4 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0055DD] text-white text-xs font-bold transition-all shadow-lg shadow-[#0066FF]/20 flex items-center gap-2"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Manage Bookings ({pendingBookings})</span>
          </Link>
          <Link
            href="/cms/services"
            className="px-4 py-2.5 rounded-xl bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 hover:border-[#0066FF] text-white light:text-slate-800 text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
          >
            <Scissors className="w-3.5 h-3.5 text-[#00D2FF] light:text-blue-600" />
            <span>Add Service</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((k, i) => {
          const Icon = k.icon;
          return (
            <div key={i} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2 hover:border-[#0066FF]/30 transition-all shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 light:text-slate-600 font-medium">{k.label}</span>
                <div className={`w-8 h-8 rounded-xl ${k.bg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${k.color}`} />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-white light:text-slate-900">{k.value}</p>
              <p className="text-[10px] text-gray-500 light:text-slate-500">{k.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Two Column Layout: Recent Bookings & System Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Bookings Queue */}
        <div className="lg:col-span-2 bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white light:text-slate-900">Live Booking Feed</h3>
              <p className="text-xs text-gray-400 light:text-slate-500">Incoming appointment reservations from customers</p>
            </div>
            <Link href="/cms/bookings" className="text-xs text-[#00D2FF] light:text-blue-600 font-semibold hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs min-w-[500px]">
              <thead>
                <tr className="border-b border-[#1A2426] light:border-slate-200 text-gray-500 light:text-slate-600">
                  <th className="pb-3">Reference</th>
                  <th className="pb-3">Client</th>
                  <th className="pb-3">Date & Slot</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#162022] light:divide-slate-200">
                {appointments.slice(0, 6).map((apt) => (
                  <tr key={apt.id} className="hover:bg-[#12181A] light:hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-mono font-bold text-[#00D2FF] light:text-blue-600">{apt.appointmentNumber}</td>
                    <td className="py-3">
                      <p className="font-semibold text-white light:text-slate-900">{apt.customerName}</p>
                      <p className="text-[10px] text-gray-500 light:text-slate-500 truncate max-w-xs">{apt.salonName}</p>
                    </td>
                    <td className="py-3 text-gray-300 light:text-slate-700">
                      {apt.date} · {apt.timeSlot}
                    </td>
                    <td className="py-3 font-bold text-white light:text-slate-900">
                      {formatCurrencyINR(apt.totalAmount)}
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        apt.status === 'CONFIRMED' ? 'bg-blue-400/15 text-blue-400' :
                        apt.status === 'COMPLETED' ? 'bg-emerald-400/15 text-emerald-400' :
                        apt.status === 'PENDING' ? 'bg-amber-400/15 text-amber-400' : 'bg-rose-400/15 text-rose-400'
                      }`}>
                        {apt.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <span className={`text-[10px] font-bold ${apt.paymentStatus === 'PAID' ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {apt.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Operational Health & Quick Actions */}
        <div className="space-y-6">
          <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <h3 className="text-base font-bold text-white light:text-slate-900">Operational Modules</h3>
            <div className="space-y-2.5">
              {[
                { label: 'Cloudinary Media Library', desc: 'Manage images & uploads', href: '/cms/media', icon: Package },
                { label: 'Coupons & Discounts', desc: 'Promotional discount codes', href: '/cms/coupons', icon: Tag },
                { label: 'Customer Reviews', desc: 'Curate client ratings', href: '/cms/reviews', icon: Star },
                { label: 'Refund Requests', desc: 'Process payment returns', href: '/cms/refunds', icon: RefreshCw },
              ].map((m, idx) => {
                const Icon = m.icon;
                return (
                  <Link
                    key={idx}
                    href={m.href}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[#12181A] light:bg-slate-50 hover:bg-[#162024] light:hover:bg-slate-100 border border-[#202E33] light:border-slate-200 hover:border-[#0066FF] transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#0066FF]/10 flex items-center justify-center text-[#00D2FF] light:text-blue-600">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-xs font-bold text-white light:text-slate-900 group-hover:text-[#00D2FF] light:group-hover:text-blue-600 transition-colors">{m.label}</p>
                      <p className="text-[10px] text-gray-500 light:text-slate-500 truncate">{m.desc}</p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-600 light:text-slate-400 group-hover:text-white light:group-hover:text-black transition-colors" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Grievances / Customer Tickets Widget */}
          <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white light:text-slate-900">Customer Grievances</h3>
              <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full">
                {complaints.filter(c => c.status !== 'RESOLVED').length} Open
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Audit client escalations and resolve complaints directly from the control panel.
            </p>
            <Link
              href="/cms/enquiries"
              className="inline-flex items-center gap-1.5 text-xs text-[#00D2FF] font-semibold hover:underline pt-1"
            >
              <span>Review Enquiries & Complaints</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>

    </div>
  );
}
