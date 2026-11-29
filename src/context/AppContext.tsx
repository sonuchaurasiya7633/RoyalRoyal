'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Salon, SalonService, Appointment, Complaint, Review, Role, ServiceCategory, NotificationItem } from '@/types';
import { INITIAL_USERS, INITIAL_SALONS, INITIAL_SERVICES, INITIAL_APPOINTMENTS, INITIAL_COMPLAINTS, INITIAL_REVIEWS, INITIAL_CATEGORIES, INITIAL_NOTIFICATIONS } from '@/data/initialData';
import { generateId } from '@/lib/utils';
import { signInWithGoogle, logoutFromFirebase } from '@/lib/firebase';

interface AppContextType {
  currentUser: User | null;
  users: User[];
  loginCustomer: (email: string) => boolean;
  loginDemoCustomer: () => void;
  loginWithGoogleFirebase: () => Promise<boolean>;
  logoutCustomer: () => void;
  updateCurrentUser: (data: Partial<User>) => void;
  deleteCurrentUser: () => void;
  loginAdmin: (role: 'SHOP_ADMIN' | 'SUPER_ADMIN') => void;
  logoutAdmin: (role: 'SHOP_ADMIN' | 'SUPER_ADMIN') => void;
  
  salons: Salon[];
  services: SalonService[];
  categories: ServiceCategory[];
  appointments: Appointment[];
  complaints: Complaint[];
  reviews: Review[];
  notifications: NotificationItem[];
  userLocation: { lat: number; lng: number } | null;
  requestUserLocation: () => Promise<void>;
  
  // Salon methods
  getSalonById: (id: string) => Salon | undefined;
  getSalonServices: (salonId: string) => SalonService[];
  updateSalon: (salon: Salon) => void;
  addSalon: (salon: Omit<Salon, 'id' | 'createdAt'>) => void;
  toggleSalonApproval: (id: string) => void;
  toggleSalonStatus: (id: string) => void;
  
  // Service methods
  addService: (service: Omit<SalonService, 'id'>) => void;
  updateService: (service: SalonService) => void;
  deleteService: (id: string) => void;

  // Appointment methods
  createAppointment: (appointmentData: Omit<Appointment, 'id' | 'appointmentNumber' | 'createdAt' | 'updatedAt'> & { bookingReference?: string; tokenAmount?: number; balanceDue?: number }) => Appointment;
  refreshBookings: () => Promise<void>;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  extendAppointmentTime: (id: string, additionalMinutes: number, customTimeSlot?: string) => void;
  markAppointmentViewed: (id: string) => void;
  cancelAppointment: (id: string) => void;
  
  // Complaints methods
  createComplaint: (complaintData: Omit<Complaint, 'id' | 'complaintNumber' | 'createdAt' | 'updatedAt' | 'responses'>) => Complaint;
  respondToComplaint: (complaintId: string, message: string) => void;
  escalateComplaint: (complaintId: string) => void;
  resolveComplaint: (complaintId: string) => void;

  // Reviews
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => void;

  // Notification methods
  addNotification: (data: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role?: Role) => void;
  clearNotifications: (role?: Role) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [salons, setSalons] = useState<Salon[]>(INITIAL_SALONS);
  const [services, setServices] = useState<SalonService[]>(INITIAL_SERVICES);
  const [categories] = useState<ServiceCategory[]>(INITIAL_CATEGORIES);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Sync to local storage on client & hydrate from MongoDB APIs
  const fetchLiveBookings = async () => {
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();
      if (data.success && Array.isArray(data.bookings)) {
        const mapped: Appointment[] = data.bookings.map((b: any) => ({
          id: b._id || b.id || b.bookingReference,
          appointmentNumber: b.bookingReference || b.bookingId || `RR-2026-${(b._id || '').slice(-4)}`,
          salonId: b.salonId || 'salon-cp-1',
          salonName: b.salonName || 'RohitRoyal Connaught Sanctuary',
          salonAddress: b.salonAddress || '',
          salonPhone: '+91 98100 23456',
          userId: b.userId || 'guest-user',
          customerName: b.customerName,
          customerEmail: b.customerEmail,
          customerPhone: b.customerPhone,
          date: b.date || b.scheduledDate,
          timeSlot: b.time || b.timeSlot,
          services: Array.isArray(b.services) && b.services.length > 0 ? b.services : [{
            serviceId: 'srv-std',
            name: b.serviceName || 'Precision Styling',
            price: b.price || b.totalAmount || 750,
            durationMinutes: 45
          }],
          totalAmount: b.totalAmount || b.price || 750,
          balanceDue: b.balanceDue || 0,
          status: b.status || b.bookingStatus || 'PENDING',
          paymentStatus: b.paymentStatus || 'PENDING',
          paymentMethod: b.paymentMethod || 'PAY_AT_SALON',
          stylist: b.stylist || b.assignedStaffName || b.assignedStaff || 'Rohit Sharma (Master Artisan)',
          stylistName: b.stylist || b.assignedStaffName || b.assignedStaff || 'Rohit Sharma (Master Artisan)',
          razorpayOrderId: b.razorpayOrderId,
          razorpayPaymentId: b.razorpayPaymentId,
          specialNotes: b.customerNotes || b.specialNotes || '',
          isViewedByAdmin: b.isViewedByAdmin || false,
          extendedMinutes: b.extendedMinutes || 0,
          createdAt: b.createdAt || new Date().toISOString(),
          updatedAt: b.updatedAt || new Date().toISOString()
        }));
        setAppointments(mapped);
        if (typeof window !== 'undefined') {
          localStorage.setItem('rr_appointments', JSON.stringify(mapped));
        }
      }
    } catch (e) {
      console.warn('Could not fetch live bookings from MongoDB:', e);
    }
  };

  useEffect(() => {
    const savedCustomer = localStorage.getItem('rr_customer_session');
    if (savedCustomer) {
      try { setCurrentUser(JSON.parse(savedCustomer)); } catch(e){}
    }

    const savedSalons = localStorage.getItem('rr_salons');
    if (savedSalons) {
      try { setSalons(JSON.parse(savedSalons)); } catch(e){}
    }
    const savedAppointments = localStorage.getItem('rr_appointments');
    if (savedAppointments) {
      try {
        const parsed = JSON.parse(savedAppointments);
        if (Array.isArray(parsed)) {
          // Exclude legacy mock items
          const realAppointments = parsed.filter((a: any) => !a.id?.startsWith('apt-10') && a.appointmentNumber !== 'RR-2026-9011' && a.appointmentNumber !== 'RR-2026-9012');
          setAppointments(realAppointments);
        }
      } catch(e){}
    }
    const savedComplaints = localStorage.getItem('rr_complaints');
    if (savedComplaints) {
      try { setComplaints(JSON.parse(savedComplaints)); } catch(e){}
    }
    const savedServices = localStorage.getItem('rr_services');
    if (savedServices) {
      try { setServices(JSON.parse(savedServices)); } catch(e){}
    }
    const savedNotifs = localStorage.getItem('rr_notifications');
    if (savedNotifs) {
      try { setNotifications(JSON.parse(savedNotifs)); } catch(e){}
    }

    // Hydrate Live Bookings from MongoDB
    fetchLiveBookings();

    // Regular polling every 15 seconds to ensure sync across tabs and devices
    const syncInterval = setInterval(() => {
      fetchLiveBookings();
    }, 15000);

    // Hydrate Live Notifications from MongoDB
    const fetchLiveNotifications = async () => {
      try {
        const res = await fetch('/api/notifications');
        const data = await res.json();
        if (data.success && Array.isArray(data.notifications) && data.notifications.length > 0) {
          const mapped: NotificationItem[] = data.notifications.map((n: any) => ({
            id: n._id || n.id,
            recipientId: n.recipientId,
            recipientRole: n.recipientRole as Role,
            title: n.title,
            message: n.message,
            type: n.type || 'BOOKING',
            read: n.read || false,
            link: n.link || '/cms/bookings',
            createdAt: n.createdAt || new Date().toISOString()
          }));
          setNotifications(mapped);
          localStorage.setItem('rr_notifications', JSON.stringify(mapped));
        }
      } catch (e) {
        console.warn('Could not fetch live notifications from MongoDB:', e);
      }
    };

    fetchLiveBookings();
    fetchLiveNotifications();

    // Setup Realtime SSE Event Listener
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/realtime/events');
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload?.type === 'CONNECTED') return;

          // Synchronize immediately on any booking or notification event
          if (
            payload?.status ||
            payload?.bookingId ||
            payload?.action ||
            payload?.type === 'NOTIFICATION' ||
            payload?.type === 'BOOKING_UPDATE'
          ) {
            fetchLiveBookings();
            fetchLiveNotifications();
          }
        } catch (err) {}
      };
    } catch (err) {}

    return () => {
      if (syncInterval) clearInterval(syncInterval);
      if (eventSource) eventSource.close();
    };
  }, []);

  const saveNotifications = (newNotifs: NotificationItem[]) => {
    setNotifications(newNotifs);
    localStorage.setItem('rr_notifications', JSON.stringify(newNotifs));
  };

  const addNotification = (data: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => {
    const newNotif: NotificationItem = {
      ...data,
      id: generateId('notif'),
      read: false,
      createdAt: new Date().toISOString()
    };
    saveNotifications([newNotif, ...notifications]);

    // Persist to MongoDB
    fetch('/api/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipientId: data.recipientId,
        recipientRole: data.recipientRole,
        title: data.title,
        message: data.message,
        type: data.type,
        link: data.link
      })
    }).catch(() => {});
  };

  const markNotificationRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    saveNotifications(updated);

    fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    }).catch(() => {});
  };

  const markAllNotificationsRead = (role?: Role) => {
    const updated = notifications.map(n => {
      if (!role || n.recipientRole === role) {
        return { ...n, read: true };
      }
      return n;
    });
    saveNotifications(updated);

    fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true, role })
    }).catch(() => {});
  };

  const clearNotifications = (role?: Role) => {
    if (!role) {
      saveNotifications([]);
    } else {
      saveNotifications(notifications.filter(n => n.recipientRole !== role));
    }
  };

  // Auth Helpers
  const loginCustomer = (email: string): boolean => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('rr_customer_session', JSON.stringify(user));
      return true;
    }
    // Automatically allow any entered or demo email to log in smoothly
    const newUser: User = {
      id: generateId('user'),
      name: email.includes('@') ? email.split('@')[0] : email,
      email: email,
      phone: '+91 98765 43210',
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      createdAt: new Date().toISOString()
    };
    setUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);
    localStorage.setItem('rr_customer_session', JSON.stringify(newUser));
    return true;
  };

  const loginDemoCustomer = () => {
    let demoUser = users.find(u => u.email.toLowerCase() === 'demo@rohitroyal.com' || u.id === 'user-demo-guest');
    if (!demoUser) {
      demoUser = {
        id: 'user-demo-guest',
        name: 'Demo VIP Guest',
        email: 'demo@rohitroyal.com',
        phone: '+91 98000 11223',
        role: 'CUSTOMER',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        createdAt: new Date().toISOString(),
        isBlocked: false,
      };
      setUsers(prev => [demoUser!, ...prev]);
    }
    setCurrentUser(demoUser);
    localStorage.setItem('rr_customer_session', JSON.stringify(demoUser));
  };

  const loginWithGoogleFirebase = async (): Promise<boolean> => {
    try {
      const res = await signInWithGoogle();
      if (res.success && res.user) {
        const fbUser = res.user;
        const existing = users.find(u => u.email.toLowerCase() === fbUser.email?.toLowerCase());
        const appUser: User = existing || {
          id: generateId('usr'),
          name: fbUser.displayName || 'Google User',
          email: fbUser.email || '',
          role: 'CUSTOMER',
          avatar: fbUser.photoURL || undefined,
          createdAt: new Date().toISOString()
        };

        if (!existing) {
          setUsers(prev => [appUser, ...prev]);
        }
        setCurrentUser(appUser);
        localStorage.setItem('rr_customer_session', JSON.stringify(appUser));
        return true;
      }
    } catch (e) {
      console.error('Google auth failed:', e);
    }
    return false;
  };

  const logoutCustomer = () => {
    setCurrentUser(null);
    localStorage.removeItem('rr_customer_session');
    logoutFromFirebase().catch(() => {});
  };

  const updateCurrentUser = (data: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...data };
    setCurrentUser(updated);
    localStorage.setItem('rr_customer_session', JSON.stringify(updated));
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    
    // Background MongoDB sync
    fetch('/api/users/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, ...data })
    }).catch(() => {});
  };

  const deleteCurrentUser = () => {
    if (!currentUser) return;
    const id = currentUser.id;
    setCurrentUser(null);
    localStorage.removeItem('rr_customer_session');
    setUsers(prev => prev.filter(u => u.id !== id));

    // Background MongoDB sync
    fetch('/api/users/profile', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: id })
    }).catch(() => {});
  };

  const loginAdmin = (role: 'SHOP_ADMIN' | 'SUPER_ADMIN') => {
    const admin = users.find(u => u.role === role);
    if (admin) {
      setCurrentUser(admin);
      localStorage.setItem('rr_customer_session', JSON.stringify(admin));
    }
  };

  const logoutAdmin = (role: 'SHOP_ADMIN' | 'SUPER_ADMIN') => {
    if (currentUser?.role === role) {
      setCurrentUser(null);
      localStorage.removeItem('rr_customer_session');
    }
  };

  const requestUserLocation = async () => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
        },
        (err) => {
          console.warn('Geolocation blocked or unavailable:', err.message);
          setUserLocation({ lat: 28.6139, lng: 77.2090 });
        }
      );
    }
  };

  // Salons
  const saveSalons = (newSalons: Salon[]) => {
    setSalons(newSalons);
    localStorage.setItem('rr_salons', JSON.stringify(newSalons));
  };

  const getSalonById = (id: string) => salons.find(s => s.id === id);
  const getSalonServices = (salonId: string) => services.filter(s => s.salonId === salonId);

  const updateSalon = (salon: Salon) => {
    const updated = salons.map(s => s.id === salon.id ? salon : s);
    saveSalons(updated);
  };

  const addSalon = (data: Omit<Salon, 'id' | 'createdAt'>) => {
    const newSalon: Salon = {
      ...data,
      id: generateId('sln'),
      createdAt: new Date().toISOString()
    };
    saveSalons([...salons, newSalon]);
  };

  const toggleSalonApproval = (id: string) => {
    const updated = salons.map(s => s.id === id ? { ...s, isApproved: !s.isApproved } : s);
    saveSalons(updated);
  };

  const toggleSalonStatus = (id: string) => {
    const updated = salons.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s);
    saveSalons(updated);
  };

  // Services
  const saveServices = (newServices: SalonService[]) => {
    setServices(newServices);
    localStorage.setItem('rr_services', JSON.stringify(newServices));
  };

  const addService = (data: Omit<SalonService, 'id'>) => {
    const newSrv: SalonService = {
      ...data,
      id: generateId('srv')
    };
    saveServices([...services, newSrv]);
  };

  const updateService = (service: SalonService) => {
    const updated = services.map(s => s.id === service.id ? service : s);
    saveServices(updated);
  };

  const deleteService = (id: string) => {
    const updated = services.filter(s => s.id !== id);
    saveServices(updated);
  };

  // Appointments
  const saveAppointments = (newApts: Appointment[]) => {
    setAppointments(newApts);
    localStorage.setItem('rr_appointments', JSON.stringify(newApts));
  };

  const createAppointment = (data: Omit<Appointment, 'id' | 'appointmentNumber' | 'createdAt' | 'updatedAt'> & { bookingReference?: string; tokenAmount?: number; balanceDue?: number }) => {
    const aptNumber = data.bookingReference || `RR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newApt: Appointment = {
      ...data,
      id: generateId('apt'),
      appointmentNumber: aptNumber,
      status: 'PENDING',
      paymentStatus: data.paymentStatus || 'PENDING',
      paymentMethod: data.paymentMethod || 'PAY_AT_SALON',
      isViewedByAdmin: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save to customer last booking ref in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('rr_customer_last_booking_ref', aptNumber);
    }

    saveAppointments([newApt, ...appointments.filter(a => a.appointmentNumber !== aptNumber)]);

    // Authoritative Single POST to MongoDB API
    fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: aptNumber,
        bookingId: aptNumber,
        userId: data.userId || 'guest-user',
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        salonId: data.salonId || 'salon-cp-1',
        salonName: data.salonName || 'RohitRoyal Connaught Sanctuary',
        salonAddress: data.salonAddress || '',
        date: data.date,
        time: data.timeSlot,
        scheduledDate: data.date,
        timeSlot: data.timeSlot,
        services: data.services,
        serviceName: data.services?.map(s => s.name).join(' + ') || 'Precision Styling',
        price: data.totalAmount,
        totalAmount: data.totalAmount,
        tokenAmount: data.tokenAmount || 0,
        balanceDue: data.balanceDue !== undefined ? data.balanceDue : (data.paymentStatus === 'PAID' ? 0 : data.totalAmount),
        paymentMethod: data.paymentMethod || 'PAY_AT_SALON',
        paymentStatus: data.paymentStatus || 'PENDING',
        razorpayOrderId: data.razorpayOrderId || null,
        razorpayPaymentId: data.razorpayPaymentId || null,
        status: 'PENDING',
        bookingStatus: 'PENDING',
        stylist: data.stylistName || data.stylist || 'Rohit Sharma (Master Artisan)',
        customerNotes: data.specialNotes || ''
      })
    })
    .then(async (res) => {
      if (res.ok) {
        // Trigger live re-sync to get authoritative database document
        fetchLiveBookings();
      }
    })
    .catch(err => console.warn('Could not sync booking to MongoDB:', err));

    // 1. Notify Customer
    addNotification({
      recipientId: data.userId,
      recipientRole: 'CUSTOMER',
      title: 'Appointment Request Submitted',
      message: `Your booking request ${aptNumber} for ${data.salonName} is booked for ${data.date} at ${data.timeSlot} (Awaiting Confirmation).`,
      type: 'BOOKING',
      link: '/appointments'
    });

    // 2. Notify Salon Admin
    addNotification({
      recipientId: data.salonId,
      recipientRole: 'SHOP_ADMIN',
      title: 'New Booking Received',
      message: `${data.customerName} booked ${data.services.map(s => s.name).join(', ')} for ${data.date} at ${data.timeSlot}.`,
      type: 'BOOKING',
      link: '/shop-admin/appointments'
    });

    // 3. Notify Super Admin
    addNotification({
      recipientId: 'super-admin',
      recipientRole: 'SUPER_ADMIN',
      title: 'New Network Booking',
      message: `New booking ${aptNumber} at ${data.salonName} (${data.customerName}).`,
      type: 'BOOKING',
      link: '/cms/bookings'
    });

    return newApt;
  };

  const updateAppointmentStatus = (id: string, status: Appointment['status']) => {
    const target = appointments.find(a => a.id === id || a.appointmentNumber === id);
    const updated = appointments.map(a => (a.id === id || a.appointmentNumber === id) ? { ...a, status, isViewedByAdmin: true, updatedAt: new Date().toISOString() } : a);
    saveAppointments(updated);

    // Sync status transition to MongoDB API
    const targetId = target?.appointmentNumber || target?.id || id;
    fetch(`/api/bookings/${targetId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }).catch(err => console.warn('Could not sync status to MongoDB:', err));

    if (target) {
      addNotification({
        recipientId: target.userId,
        recipientRole: 'CUSTOMER',
        title: `Appointment ${status}`,
        message: `Your booking ${target.appointmentNumber} status changed to ${status}.`,
        type: 'BOOKING',
        link: '/appointments'
      });
    }
  };

  const markAppointmentViewed = (id: string) => {
    const target = appointments.find(a => a.id === id || a.appointmentNumber === id);
    const updated = appointments.map(a => (a.id === id || a.appointmentNumber === id) ? { ...a, isViewedByAdmin: true } : a);
    saveAppointments(updated);

    const targetId = target?.appointmentNumber || target?.id || id;
    fetch(`/api/bookings/${targetId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isViewedByAdmin: true })
    }).catch(() => {});
  };

  const extendAppointmentTime = (id: string, additionalMinutes: number, customTimeSlot?: string) => {
    const target = appointments.find(a => a.id === id || a.appointmentNumber === id);
    if (!target) return;

    let newTimeSlot = customTimeSlot || target.timeSlot;
    if (!customTimeSlot && target.timeSlot) {
      try {
        const parts = target.timeSlot.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (parts) {
          let hours = parseInt(parts[1], 10);
          let mins = parseInt(parts[2], 10);
          const ampm = parts[3].toUpperCase();
          if (ampm === 'PM' && hours < 12) hours += 12;
          if (ampm === 'AM' && hours === 12) hours = 0;
          
          mins += additionalMinutes;
          while (mins >= 60) {
            mins -= 60;
            hours = (hours + 1) % 24;
          }
          const finalAmpm = hours >= 12 ? 'PM' : 'AM';
          const finalHours = hours % 12 === 0 ? 12 : hours % 12;
          newTimeSlot = `${finalHours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')} ${finalAmpm}`;
        }
      } catch (e) {
        newTimeSlot = `${target.timeSlot} (+${additionalMinutes}m)`;
      }
    }

    const updated = appointments.map(a => {
      if (a.id === id || a.appointmentNumber === id) {
        return {
          ...a,
          timeSlot: newTimeSlot,
          extendedMinutes: (a.extendedMinutes || 0) + additionalMinutes,
          updatedAt: new Date().toISOString()
        };
      }
      return a;
    });

    saveAppointments(updated);

    const targetId = target?.appointmentNumber || target?.id || id;
    fetch(`/api/bookings/${targetId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        extendedMinutes: additionalMinutes,
        time: newTimeSlot,
        timeSlot: newTimeSlot
      })
    }).catch(() => {});

    // Notify Customer
    addNotification({
      recipientId: target.userId,
      recipientRole: 'CUSTOMER',
      title: '⏰ Appointment Time Adjusted',
      message: `Your booking ${target.appointmentNumber} time has been extended by ${additionalMinutes} mins to ${newTimeSlot}.`,
      type: 'BOOKING',
      link: '/appointments'
    });

    // Notify Salon Staff
    addNotification({
      recipientId: target.salonId,
      recipientRole: 'SHOP_ADMIN',
      title: 'Slot Extended',
      message: `Booking ${target.appointmentNumber} extended +${additionalMinutes}m. New slot: ${newTimeSlot}.`,
      type: 'BOOKING',
      link: '/cms/bookings'
    });
  };

  const cancelAppointment = (id: string) => {
    updateAppointmentStatus(id, 'CANCELLED');
  };

  // Complaints
  const saveComplaints = (newCmps: Complaint[]) => {
    setComplaints(newCmps);
    localStorage.setItem('rr_complaints', JSON.stringify(newCmps));
  };

  const createComplaint = (data: Omit<Complaint, 'id' | 'complaintNumber' | 'createdAt' | 'updatedAt' | 'responses'>) => {
    const cmpNum = `CMP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newCmp: Complaint = {
      ...data,
      id: generateId('cmp'),
      complaintNumber: cmpNum,
      responses: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    saveComplaints([newCmp, ...complaints]);

    addNotification({
      recipientId: 'super-admin',
      recipientRole: 'SUPER_ADMIN',
      title: 'New Complaint Filed',
      message: `${data.customerName} filed a complaint regarding ${data.salonName}: "${data.subject}"`,
      type: 'COMPLAINT',
      link: '/super-admin/complaints'
    });

    return newCmp;
  };

  const respondToComplaint = (complaintId: string, message: string) => {
    const cmp = complaints.find(c => c.id === complaintId);
    if (!cmp) return;

    const newResponse = {
      id: generateId('resp'),
      authorName: currentUser?.name || 'Administrator',
      authorRole: currentUser?.role || 'SUPER_ADMIN',
      message,
      createdAt: new Date().toISOString()
    };

    const updated = complaints.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          responses: [...c.responses, newResponse],
          status: c.status === 'OPEN' ? ('IN_REVIEW' as const) : c.status,
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });

    saveComplaints(updated);

    addNotification({
      recipientId: cmp.userId,
      recipientRole: 'CUSTOMER',
      title: 'New Response on Complaint',
      message: `You received a response on ticket ${cmp.complaintNumber}.`,
      type: 'COMPLAINT',
      link: '/complaints'
    });
  };

  const escalateComplaint = (complaintId: string) => {
    const updated = complaints.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          status: 'ESCALATED' as const,
          isEscalatedToSuperAdmin: true,
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });
    saveComplaints(updated);
  };

  const resolveComplaint = (complaintId: string) => {
    const updated = complaints.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          status: 'RESOLVED' as const,
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });
    saveComplaints(updated);
  };

  // Reviews
  const addReview = (reviewData: Omit<Review, 'id' | 'createdAt'>) => {
    const newRev: Review = {
      ...reviewData,
      id: generateId('rev'),
      createdAt: new Date().toISOString()
    };
    const updated = [newRev, ...reviews];
    setReviews(updated);
    localStorage.setItem('rr_reviews', JSON.stringify(updated));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        loginCustomer,
        loginDemoCustomer,
        loginWithGoogleFirebase,
        logoutCustomer,
        updateCurrentUser,
        deleteCurrentUser,
        loginAdmin,
        logoutAdmin,
        salons,
        services,
        categories,
        appointments,
        complaints,
        reviews,
        notifications,
        userLocation,
        requestUserLocation,
        getSalonById,
        getSalonServices,
        updateSalon,
        addSalon,
        toggleSalonApproval,
        toggleSalonStatus,
        addService,
        updateService,
        deleteService,
        createAppointment,
        refreshBookings: fetchLiveBookings,
        updateAppointmentStatus,
        extendAppointmentTime,
        markAppointmentViewed,
        cancelAppointment,
        createComplaint,
        respondToComplaint,
        escalateComplaint,
        resolveComplaint,
        addReview,
        addNotification,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
}
