export type Role = 'CUSTOMER' | 'SHOP_ADMIN' | 'SUPER_ADMIN';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'ASSIGNED' | 'CHECKED_IN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'REJECTED' | 'AWAITING_PAYMENT' | 'RESCHEDULED' | 'NO_SHOW';

export type PaymentStatus = 'PENDING' | 'PAID' | 'PARTIALLY_PAID' | 'FAILED' | 'REFUNDED';

export type ComplaintStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'ESCALATED';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  avatar?: string;
  createdAt: string;
  isBlocked?: boolean;
}

export interface Salon {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  phone: string;
  email: string;
  rating: number;
  totalReviews: number;
  images: string[];
  bannerImage: string;
  openingHours: string; // e.g. "09:00 AM - 09:00 PM"
  openDays: string[]; // e.g. ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  isActive: boolean;
  isApproved: boolean;
  shopAdminId: string;
  createdAt: string;
  distanceKm?: number; // Calculated dynamic distance
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string;
  icon?: string;
}

export interface SalonService {
  id: string;
  salonId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  image: string;
  isActive: boolean;
}

export interface BookedService {
  serviceId: string;
  name: string;
  price: number;
  durationMinutes: number;
}

export interface Appointment {
  id: string;
  appointmentNumber: string;
  salonId: string;
  salonName: string;
  salonAddress: string;
  salonPhone: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm format
  services: BookedService[];
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: 'ONLINE_RAZORPAY' | 'PAY_AT_SALON' | 'TOKEN_ADVANCE';
  tokenAmount?: number;
  balanceDue?: number;
  extendedMinutes?: number;
  isViewedByAdmin?: boolean;
  stylistName?: string;
  stylist?: string;
  assignedStaff?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  specialNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Complaint {
  id: string;
  complaintNumber: string;
  appointmentId?: string;
  salonId: string;
  salonName: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  subject: string;
  description: string;
  status: ComplaintStatus;
  isEscalatedToSuperAdmin: boolean;
  responses: ComplaintResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface ComplaintResponse {
  id: string;
  authorName: string;
  authorRole: Role;
  message: string;
  createdAt: string;
}

export interface Review {
  id: string;
  appointmentId: string;
  salonId: string;
  userId: string;
  customerName: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  recipientRole: Role;
  title: string;
  message: string;
  type: 'BOOKING' | 'PAYMENT' | 'COMPLAINT' | 'SYSTEM';
  read: boolean;
  link?: string;
  createdAt: string;
}
