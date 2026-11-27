'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { Bell, CheckCheck, Trash2, Calendar, MessageSquare, DollarSign, Info } from 'lucide-react';

export default function DashboardNotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, clearNotifications, currentUser } = useApp();

  const role = currentUser?.role || 'CUSTOMER';
  const roleNotifs = notifications.filter(n => n.recipientRole === role || !n.recipientRole);

  const getIcon = (type: string) => {
    switch (type) {
      case 'BOOKING': return <Calendar className="w-4 h-4 text-blue-400" />;
      case 'COMPLAINT': return <MessageSquare className="w-4 h-4 text-rose-400" />;
      case 'PAYMENT': return <DollarSign className="w-4 h-4 text-emerald-400" />;
      default: return <Info className="w-4 h-4 text-[#00D2FF]" />;
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Notifications</h2>
          <p className="text-xs text-gray-400 mt-1">Real-time alerts regarding appointments, requests, and platform events</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => markAllNotificationsRead(role as any)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#12181A] light:bg-slate-100 border border-[#202E33] light:border-slate-300 text-xs font-semibold text-gray-300 light:text-slate-700 hover:text-white"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark all read</span>
          </button>
          <button
            onClick={() => clearNotifications(role as any)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#12181A] light:bg-slate-100 border border-[#202E33] light:border-slate-300 text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl overflow-hidden divide-y divide-[#1A2426] light:divide-slate-200">
        {roleNotifs.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-xs">No notifications right now.</p>
          </div>
        ) : (
          roleNotifs.map(n => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`p-4 flex items-start gap-3 cursor-pointer transition-colors ${
                !n.read ? 'bg-[#0066FF]/5 light:bg-blue-50/50' : 'hover:bg-[#12181A] light:hover:bg-slate-50'
              }`}
            >
              <div className="w-8 h-8 rounded-lg bg-[#12181A] light:bg-slate-100 flex items-center justify-center shrink-0">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <h4 className={`text-xs font-bold ${!n.read ? 'text-[#00D2FF] light:text-blue-600' : 'text-white light:text-slate-900'}`}>
                    {n.title}
                  </h4>
                  <span className="text-[10px] text-gray-500">
                    {new Date(n.createdAt).toLocaleDateString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-gray-400 light:text-slate-600">{n.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
