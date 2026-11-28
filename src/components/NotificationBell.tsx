'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Calendar, CreditCard, MessageSquare, Info, X, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Role, NotificationItem } from '@/types';

interface NotificationBellProps {
  role?: Role;
  className?: string;
}

function parseTimeToMinutes(timeStr: string): number | null {
  if (!timeStr) return null;
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const ampm = match[3].toUpperCase();
  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export default function NotificationBell({ role = 'SUPER_ADMIN', className = '' }: NotificationBellProps) {
  const { notifications, markNotificationRead, markAllNotificationsRead, appointments, markAppointmentViewed, currentUser } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [isRinging, setIsRinging] = useState(false);
  const [latestAlert, setLatestAlert] = useState<{ id: string; title: string; message: string; isPreService?: boolean; bookingId?: string } | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('rr_sound_muted') === 'true';
    } catch {
      return false;
    }
  });

  const panelRef = useRef<HTMLDivElement>(null);
  const ringIntervalRef = useRef<any>(null);
  const alerted15MinRef = useRef<Set<string>>(new Set());

  // Filter notifications for this role or specific recipient
  const roleNotifications = notifications.filter(n => !role || n.recipientRole === role || role === 'SUPER_ADMIN');
  const unreadCount = roleNotifications.filter(n => !n.read).length;

  const toggleMute = () => {
    setIsMuted(prev => {
      const next = !prev;
      try {
        localStorage.setItem('rr_sound_muted', String(next));
      } catch {}
      if (next && ringIntervalRef.current) {
        clearInterval(ringIntervalRef.current);
        ringIntervalRef.current = null;
      }
      return next;
    });
  };

  // Web Audio API Luxury Chime Synthesis
  const playChimeSound = () => {
    if (isMuted) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      // Primary clear bell tone (A5)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, now);
      osc1.frequency.exponentialRampToValueAtTime(1760, now + 0.08);
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.6);
      gain1.gain.setValueAtTime(0.6, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.7);

      // Harmonious chime (E6)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1318.5, now + 0.15);
      gain2.gain.setValueAtTime(0.5, now + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.15);
      osc2.stop(now + 1.1);
    } catch (e) {
      console.warn('AudioContext chime blocked or pending user gesture:', e);
    }
  };

  const startContinuousRinging = (alertData: { id: string; title: string; message: string; bookingId?: string; isPreService?: boolean }) => {
    setIsRinging(true);
    setLatestAlert(alertData);
    if (!isMuted) {
      playChimeSound();
    }

    if (ringIntervalRef.current) clearInterval(ringIntervalRef.current);
    if (!isMuted) {
      ringIntervalRef.current = setInterval(() => {
        playChimeSound();
      }, 2200);
    }

    // Browser native desktop notification if supported
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(alertData.title, {
          body: alertData.message,
          icon: '/logo.png',
          requireInteraction: true,
        });
      } catch (e) {}
    }
  };

  const stopContinuousRinging = (bookingIdToMark?: string) => {
    setIsRinging(false);
    if (ringIntervalRef.current) {
      clearInterval(ringIntervalRef.current);
      ringIntervalRef.current = null;
    }
    const targetId = bookingIdToMark || latestAlert?.bookingId;
    if (targetId) {
      markAppointmentViewed(targetId);
    }
  };

  // Continuous Ringing & 15-Minute Pre-Service Alert Checker (Requirement 7)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkServiceTimings = () => {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      // 1. Check for 15-Minute Advance Service Alert for today's confirmed slots
      appointments.forEach(apt => {
        if (apt.status === 'CONFIRMED' && apt.date === todayStr && apt.timeSlot) {
          const slotMinutes = parseTimeToMinutes(apt.timeSlot);
          if (slotMinutes !== null) {
            const diff = slotMinutes - currentMinutes;
            // Within 0 to 15 minutes of scheduled service
            if (diff >= 0 && diff <= 15 && !alerted15MinRef.current.has(apt.id)) {
              alerted15MinRef.current.add(apt.id);
              const isForCurrentCustomer = currentUser && apt.userId === currentUser.id;

              startContinuousRinging({
                id: `pre-service-${apt.id}`,
                bookingId: apt.id,
                isPreService: true,
                title: isForCurrentCustomer
                  ? '⏰ Your Service Starts in 15 Minutes!'
                  : `⏰ 15-Min Alert: ${apt.customerName}`,
                message: isForCurrentCustomer
                  ? `Your treatment (${apt.services?.[0]?.name || 'Luxury Service'}) begins at ${apt.timeSlot}. Please arrive at the suite lounge.`
                  : `Appointment ${apt.appointmentNumber} for ${apt.customerName} starts in ${diff}m at ${apt.timeSlot}. Suite prep ready?`
              });
            }
          }
        }
      });

      // 2. Continuous Ringing Alarm: if unviewed pending booking exists, keep ringing until action/status change
      if (role !== 'CUSTOMER') {
        const unhandledPending = appointments.find(a => a.status === 'PENDING' && !a.isViewedByAdmin);
        if (unhandledPending) {
          if (!isRinging) {
            startContinuousRinging({
              id: unhandledPending.id,
              bookingId: unhandledPending.id,
              title: '🔔 Pending Booking Request Awaiting Action!',
              message: `${unhandledPending.customerName} requested ${unhandledPending.services?.[0]?.name || 'Service'} for ${unhandledPending.date} at ${unhandledPending.timeSlot}. Action required.`
            });
          }
        } else {
          // All pending requests resolved or completed -> immediately stop ringing!
          if (isRinging && latestAlert && !latestAlert.isPreService) {
            stopContinuousRinging();
          }
        }
      }
    };

    checkServiceTimings();
    const timingInterval = setInterval(checkServiceTimings, 15000);
    return () => clearInterval(timingInterval);
  }, [appointments, currentUser, role, isRinging, isMuted]);

  // Real-time EventSource listener
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/realtime/events');
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data?.type === 'CONNECTED') return;

          // If a booking is COMPLETED, CANCELLED, or REJECTED, immediately shut off continuous ringing!
          if (
            ['COMPLETED', 'CANCELLED', 'REJECTED'].includes(data?.status) ||
            ['COMPLETED', 'CANCELLED', 'REJECTED'].includes(data?.bookingStatus)
          ) {
            stopContinuousRinging(data?.bookingId);
            return;
          }

          // Trigger continuous alarm ONLY on actual new booking alert
          if (data?.status === 'NEW_BOOKING_ALERT' || (data?.status === 'PENDING' && data?.isNewBooking)) {
            startContinuousRinging({
              id: data.bookingId || `BK-${Date.now().toString().slice(-4)}`,
              bookingId: data.bookingId,
              title: '🔔 New Salon Booking Received!',
              message: `${data?.customerName || 'A customer'} reserved ${data?.serviceName || 'a treatment'} (${data?.time || 'Immediate'}).`,
            });
          }
        } catch (err) {}
      };
    } catch (err) {}

    return () => {
      if (eventSource) eventSource.close();
      if (ringIntervalRef.current) clearInterval(ringIntervalRef.current);
    };
  }, [isMuted]);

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

  const handleBellClick = () => {
    if (isRinging) {
      stopContinuousRinging();
    }
    setIsOpen(!isOpen);
  };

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
    <div className={`relative inline-block ${className}`} ref={panelRef}>
      {/* Visual Ringing Banner (Floats above when booking arrives or 15-min reminder fires) */}
      {isRinging && latestAlert && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border animate-bounce ${
          latestAlert.isPreService
            ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white border-sky-300'
            : 'bg-gradient-to-r from-amber-500 to-amber-600 text-black border-amber-300'
        }`}>
          <Bell className="w-5 h-5 animate-spin" />
          <div className="max-w-xs">
            <p className="font-bold text-xs">{latestAlert.title}</p>
            <p className="text-[11px] opacity-90 leading-tight mt-0.5">{latestAlert.message}</p>
          </div>
          <div className="flex items-center gap-1.5 ml-2">
            {role !== 'CUSTOMER' && (
              <button
                onClick={toggleMute}
                className="px-2 py-1 bg-black/30 text-white font-bold text-xs rounded-xl hover:bg-black/50 transition-colors shadow-sm flex items-center gap-1"
                title={isMuted ? 'Unmute Sound' : 'Silence Sound'}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-white" />}
                <span>{isMuted ? 'Muted' : 'Silence'}</span>
              </button>
            )}
            {role !== 'CUSTOMER' && !latestAlert.isPreService && (
              <Link
                href="/cms/bookings"
                onClick={() => stopContinuousRinging(latestAlert.bookingId)}
                className="px-2.5 py-1 bg-white text-black font-extrabold text-xs rounded-xl hover:bg-neutral-100 transition-colors shadow-sm"
              >
                Review
              </Link>
            )}
            <button
              onClick={() => stopContinuousRinging(latestAlert.bookingId)}
              className="px-2.5 py-1 bg-black text-amber-400 font-bold text-xs rounded-xl hover:bg-neutral-900 transition-colors shadow-sm"
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}

      {/* Bell Button */}
      <button
        onClick={handleBellClick}
        className={`relative p-2 rounded-xl border transition-all shadow-sm flex items-center justify-center ${
          isRinging
            ? 'bg-amber-500 text-black border-amber-400 ring-4 ring-amber-500/40 animate-pulse'
            : 'border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:border-amber-500'
        }`}
        aria-label="View notifications"
        title={isRinging ? 'Alarm Ringing! Click to Silence' : isMuted ? 'Notifications (Audio Muted)' : 'Notifications'}
      >
        <Bell className={`w-4 h-4 ${isRinging ? 'animate-bounce text-black' : 'text-amber-500'}`} />
        {(unreadCount > 0 || isRinging) && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white font-extrabold text-[10px] rounded-full flex items-center justify-center shadow-md animate-pulse">
            {isRinging ? '🔔' : unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Notification Window */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#161616] border border-neutral-200 dark:border-neutral-800 shadow-2xl z-50 overflow-hidden text-xs">
          {/* Header */}
          <div className="p-3.5 px-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-900/60">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-neutral-900 dark:text-white">Notifications</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-[10px]">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Silence & Test Chime Triggers — only for Admin/Staff CMS, isolated from public customer view */}
              {role !== 'CUSTOMER' && (
                <>
                  <button
                    onClick={toggleMute}
                    className={`text-[10px] px-2 py-0.5 rounded font-semibold flex items-center gap-1 transition-colors ${
                      isMuted 
                        ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30' 
                        : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                    }`}
                    title={isMuted ? 'Audio is Muted (Click to Unmute)' : 'Click to Mute / Silence Audio'}
                  >
                    {isMuted ? <VolumeX className="w-3 h-3 text-rose-500" /> : <Volume2 className="w-3 h-3 text-emerald-500" />}
                    <span>{isMuted ? 'Muted' : 'Sound On'}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (isRinging) stopContinuousRinging();
                      else startContinuousRinging({ id: 'BK-TEST', title: '🔔 Test Alarm Triggered', message: 'Continuous chime is active.' });
                    }}
                    className="text-[10px] px-2 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold flex items-center gap-1"
                    title="Test continuous alarm sound"
                  >
                    {isRinging ? <VolumeX className="w-3 h-3 text-rose-500" /> : <Volume2 className="w-3 h-3 text-amber-500" />}
                    <span>{isRinging ? 'Stop' : 'Test Alarm'}</span>
                  </button>
                </>
              )}

              {unreadCount > 0 && (
                <button
                  onClick={() => markAllNotificationsRead(role)}
                  className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 font-semibold"
                >
                  <CheckCheck className="w-3 h-3" />
                  <span>Mark read</span>
                </button>
              )}

              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-md text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800">
            {roleNotifications.length === 0 ? (
              <div className="p-8 text-center text-neutral-400">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-30 text-amber-500" />
                <p className="text-xs">No notifications right now</p>
                <p className="text-[10px] text-neutral-500 mt-0.5">Booking alerts will ring here in real-time</p>
              </div>
            ) : (
              roleNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={`p-3.5 px-4 flex items-start gap-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer ${
                    !n.read ? 'bg-amber-500/5 dark:bg-amber-500/[0.03]' : ''
                  }`}
                >
                  <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 shrink-0 mt-0.5">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-xs ${!n.read ? 'font-bold text-neutral-900 dark:text-white' : 'font-medium text-neutral-700 dark:text-neutral-300'}`}>
                        {n.title}
                      </p>
                      <span className="text-[10px] text-neutral-400 shrink-0">{(n.createdAt || '').split('T')[0]}</span>
                    </div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 px-4 bg-neutral-50 dark:bg-neutral-900/60 border-t border-neutral-100 dark:border-neutral-800 text-center">
            <Link
              href="/cms/bookings"
              onClick={() => setIsOpen(false)}
              className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline font-bold"
            >
              Open Booking Queue →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
