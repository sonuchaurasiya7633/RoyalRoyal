'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Bell, CheckCheck, Calendar, CreditCard, MessageSquare, 
  Info, X, Volume2, VolumeX, Sparkles, AlertTriangle, ArrowRight 
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Role, NotificationItem } from '@/types';

interface NotificationBellProps {
  role?: Role;
  className?: string;
}

// Web Audio API Luxury Dual-Tone Chime Generator
function playSynthesizedBell(): boolean {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
      if (ctx.state === 'suspended') return false;
    }

    const now = ctx.currentTime;

    // Primary High Bell Chime (E6 ~ 1318.5 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1318.5, now);
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.35);
    gain1.gain.setValueAtTime(0.7, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.85);

    // Secondary Harmonic Resonance (C#6 ~ 1108.7 Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1108.7, now + 0.1);
    gain2.gain.setValueAtTime(0.45, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.1);
    osc2.stop(now + 1.1);

    return true;
  } catch (err) {
    return false;
  }
}

export default function NotificationBell({ role = 'SUPER_ADMIN', className = '' }: NotificationBellProps) {
  const { notifications, markNotificationRead, markAllNotificationsRead, appointments } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('rr_sound_muted') === 'true';
    } catch {
      return false;
    }
  });

  const [isAutoplayBlocked, setIsAutoplayBlocked] = useState(false);
  const ringIntervalRef = useRef<any>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Active Pending Bookings in MongoDB
  const pendingBookings = appointments.filter(a => a.status === 'PENDING');
  const pendingCount = pendingBookings.length;
  const hasPending = pendingCount > 0 && role !== 'CUSTOMER';

  const roleNotifications = notifications.filter(n => !role || n.recipientRole === role || role === 'SUPER_ADMIN');
  const unreadCount = roleNotifications.filter(n => !n.read).length;

  const toggleMute = () => {
    setIsMuted(prev => {
      const next = !prev;
      try {
        localStorage.setItem('rr_sound_muted', String(next));
      } catch {}
      return next;
    });
  };

  const handleUnlockAudio = async () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        await ctx.resume();
      }
      playSynthesizedBell();
      setIsAutoplayBlocked(false);
      setIsMuted(false);
      localStorage.setItem('rr_sound_muted', 'false');
    } catch (e) {
      console.warn('Could not unlock audio:', e);
    }
  };

  // Continuous Bell Ringing Loop for Pending Bookings
  // System Rule: Alarm rings repeatedly until authorized admin confirms, rejects, or updates status
  // Simply opening/reading notifications MUST NOT stop the alarm!
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!hasPending) {
      if (ringIntervalRef.current) {
        clearInterval(ringIntervalRef.current);
        ringIntervalRef.current = null;
      }
      return;
    }

    // Play immediate chime
    if (!isMuted) {
      const success = playSynthesizedBell();
      if (!success) {
        setIsAutoplayBlocked(true);
      }
    }

    // Interval to repeat alarm every 2.4 seconds
    if (ringIntervalRef.current) clearInterval(ringIntervalRef.current);
    ringIntervalRef.current = setInterval(() => {
      if (!isMuted) {
        const success = playSynthesizedBell();
        if (!success) {
          setIsAutoplayBlocked(true);
        }
      }
    }, 2400);

    // Native browser push notification if permitted
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const latest = pendingBookings[0];
        new Notification('🔔 Pending Booking Awaiting Decision!', {
          body: `${latest.customerName} requested ${latest.services?.[0]?.name || 'Service'} on ${latest.date} at ${latest.timeSlot}.`,
          icon: '/logo.png',
          requireInteraction: true,
        });
      } catch (e) {}
    }

    return () => {
      if (ringIntervalRef.current) {
        clearInterval(ringIntervalRef.current);
        ringIntervalRef.current = null;
      }
    };
  }, [hasPending, isMuted, pendingCount]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'BOOKING':
        return <Calendar className="w-3.5 h-3.5 text-amber-500" />;
      case 'PAYMENT':
        return <CreditCard className="w-3.5 h-3.5 text-emerald-400" />;
      case 'COMPLAINT':
        return <MessageSquare className="w-3.5 h-3.5 text-rose-400" />;
      default:
        return <Info className="w-3.5 h-3.5 text-blue-400" />;
    }
  };

  return (
    <>
      {/* 1. Global Continuous Alarm Floating Banner (Always visible when pending bookings exist) */}
      {hasPending && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-gradient-to-r from-rose-700 via-amber-600 to-rose-700 text-white shadow-2xl px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 border-b border-white/20 animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center animate-bounce shrink-0">
              <Bell className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <p className="text-xs font-black tracking-wide uppercase flex items-center gap-2">
                <span>🚨 {pendingCount} PENDING BOOKING{pendingCount > 1 ? 'S' : ''} AWAITING SALON DECISION</span>
                <span className="px-1.5 py-0.5 rounded-full bg-black/40 text-[9px] font-mono">Continuous Bell Active</span>
              </p>
              <p className="text-[11px] text-white/90">
                Latest: <strong className="text-amber-200">{pendingBookings[0]?.customerName}</strong> ({pendingBookings[0]?.date} at {pendingBookings[0]?.timeSlot}) • Alarm will repeat until Accepted or Rejected.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAutoplayBlocked && (
              <button
                onClick={handleUnlockAudio}
                className="px-3 py-1 rounded-xl bg-white text-rose-700 font-extrabold text-xs uppercase tracking-wider shadow-lg hover:bg-neutral-100 transition-all flex items-center gap-1.5 animate-pulse"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Enable Sound</span>
              </button>
            )}

            <button
              onClick={toggleMute}
              className="px-2.5 py-1 rounded-xl bg-black/40 hover:bg-black/60 text-white font-bold text-xs transition-colors flex items-center gap-1.5"
              title={isMuted ? 'Unmute Alarm Sound' : 'Mute Sound'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-white" />}
              <span>{isMuted ? 'Unmute Bell' : 'Mute Bell'}</span>
            </button>

            <Link
              href="/cms/bookings"
              className="px-3 py-1 rounded-xl bg-white text-black font-extrabold text-xs uppercase tracking-wider hover:bg-neutral-100 transition-colors shadow-md flex items-center gap-1"
            >
              <span>Review Bookings</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}

      {/* 2. Notification Bell Icon in CMS Topbar */}
      <div className={`relative inline-block ${className}`} ref={panelRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`relative p-2 rounded-xl border transition-all shadow-sm flex items-center justify-center ${
            hasPending
              ? 'bg-amber-500 text-black border-amber-400 ring-4 ring-amber-500/40 animate-pulse'
              : 'border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:border-amber-500'
          }`}
          aria-label="View notifications"
          title={hasPending ? `${pendingCount} Pending Bookings! Alarm Ringing` : isMuted ? 'Notifications (Muted)' : 'Notifications'}
        >
          <Bell className={`w-4 h-4 ${hasPending ? 'animate-bounce text-black' : 'text-amber-500'}`} />
          {(unreadCount > 0 || hasPending) && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white font-extrabold text-[10px] rounded-full flex items-center justify-center shadow-md animate-pulse">
              {hasPending ? pendingCount : unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Dropdown Notification Window */}
        {isOpen && (
          <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#161616] border border-neutral-200 dark:border-neutral-800 shadow-2xl z-50 overflow-hidden text-xs">
            {/* Header */}
            <div className="p-3.5 px-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-900/60">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-neutral-900 dark:text-white">Live Notifications</span>
                {pendingCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-500 font-extrabold text-[10px] animate-pulse">
                    {pendingCount} Pending
                  </span>
                )}
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-[10px]">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMute}
                  className="p-1 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-800 dark:hover:text-white transition-colors"
                  title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllNotificationsRead(role)}
                    className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <CheckCheck className="w-3 h-3" /> Mark all read
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800/60">
              {/* Highlight Pending Bookings first */}
              {pendingBookings.length > 0 && (
                <div className="bg-amber-500/5 p-3 border-b border-amber-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-amber-500 uppercase tracking-wider flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Action Required ({pendingBookings.length})
                    </span>
                    <Link
                      href="/cms/bookings"
                      onClick={() => setIsOpen(false)}
                      className="text-[10px] text-amber-400 font-bold underline"
                    >
                      Open Bookings
                    </Link>
                  </div>
                  {pendingBookings.slice(0, 3).map(pb => (
                    <div key={pb.id} className="p-2 bg-black/20 rounded-xl flex items-center justify-between text-neutral-200">
                      <div>
                        <p className="font-bold text-white">{pb.customerName} <span className="font-mono text-[10px] text-amber-400">({pb.appointmentNumber})</span></p>
                        <p className="text-[10px] text-neutral-400">{pb.date} at {pb.timeSlot} • {pb.services?.[0]?.name}</p>
                      </div>
                      <Link
                        href="/cms/bookings"
                        onClick={() => setIsOpen(false)}
                        className="px-2 py-1 rounded bg-[#C2185B] text-white text-[10px] font-bold"
                      >
                        Action
                      </Link>
                    </div>
                  ))}
                </div>
              )}

              {roleNotifications.length === 0 && pendingBookings.length === 0 ? (
                <div className="p-8 text-center text-neutral-400">
                  <Bell className="w-6 h-6 mx-auto mb-2 opacity-30" />
                  <p className="text-xs">No notifications right now</p>
                </div>
              ) : (
                roleNotifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3.5 transition-colors ${
                      n.read ? 'bg-transparent' : 'bg-neutral-50/70 dark:bg-neutral-900/40'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 shrink-0 p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                        {getIcon(n.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className={`font-semibold text-xs truncate ${n.read ? 'text-neutral-700 dark:text-neutral-300' : 'text-neutral-900 dark:text-white font-bold'}`}>
                            {n.title}
                          </p>
                          {!n.read && (
                            <button
                              onClick={() => markNotificationRead(n.id)}
                              className="w-2 h-2 rounded-full bg-amber-500 shrink-0"
                              title="Mark read"
                            />
                          )}
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-snug">
                          {n.message}
                        </p>
                        <div className="flex items-center justify-between mt-2 pt-1 border-t border-neutral-100 dark:border-neutral-800/40">
                          <span className="text-[10px] text-neutral-400">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {n.link && (
                            <Link
                              href={n.link}
                              onClick={() => {
                                markNotificationRead(n.id);
                                setIsOpen(false);
                              }}
                              className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold hover:underline flex items-center gap-0.5"
                            >
                              <span>View details</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
