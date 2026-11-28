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
  createAppointment: (appointmentData: Omit<Appointment, 'id' | 'appointmentNumber' | 'createdAt' | 'updatedAt'>) => Appointment;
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
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Sync to local storage on client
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
      try { setAppointments(JSON.parse(savedAppointments)); } catch(e){}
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
  };

  const markNotificationRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    saveNotifications(updated);
  };

  const markAllNotificationsRead = (role?: Role) => {
    const updated = notifications.map(n => {
      if (!role || n.recipientRole === role) {
        return { ...n, read: true };
      }
      return n;
    });
    saveNotifications(updated);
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

  const createAppointment = (data: Omit<Appointment, 'id' | 'appointmentNumber' | 'createdAt' | 'updatedAt'>) => {
    const aptNumber = `RR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newApt: Appointment = {
      ...data,
      id: generateId('apt'),
      appointmentNumber: aptNumber,
      isViewedByAdmin: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    saveAppointments([newApt, ...appointments]);

    // 1. Notify Customer
    addNotification({
      recipientId: data.userId,
      recipientRole: 'CUSTOMER',
      title: 'Appointment Reserved',
      message: `Your booking ${aptNumber} for ${data.salonName} is booked for ${data.date} at ${data.timeSlot}.`,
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
    const target = appointments.find(a => a.id === id);
    const updated = appointments.map(a => a.id === id ? { ...a, status, isViewedByAdmin: true, updatedAt: new Date().toISOString() } : a);
    saveAppointments(updated);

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
    const updated = appointments.map(a => a.id === id ? { ...a, isViewedByAdmin: true } : a);
    saveAppointments(updated);
  };

  const extendAppointmentTime = (id: string, additionalMinutes: number, customTimeSlot?: string) => {
    const target = appointments.find(a => a.id === id);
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
      if (a.id === id) {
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
