// ==============================================================================
// RRB SALON — ZOD VALIDATION SCHEMAS
// ==============================================================================
import { z } from 'zod';

export const UserRegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
  role: z.enum(['SUPER_ADMIN', 'SHOP_ADMIN', 'FREELANCER', 'CUSTOMER']).optional(),
});

export const UserLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const AdminLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const ServiceCreateSchema = z.object({
  name: z.string().min(2, 'Service name is required'),
  categoryId: z.string().min(1, 'Category is required'),
  categoryName: z.string().optional(),
  description: z.string().min(5, 'Description is required'),
  shortDescription: z.string().optional(),
  price: z.number().min(0, 'Price must be positive'),
  discountedPrice: z.number().optional(),
  durationMinutes: z.number().min(10, 'Duration must be at least 10 minutes'),
  coverImage: z.string().optional(),
  tags: z.array(z.string()).optional(),
  availableLocations: z.array(z.string()).optional(),
});

export const BookingCreateSchema = z.object({
  salonId: z.string().min(1, 'Salon is required'),
  salonName: z.string().min(1, 'Salon name is required'),
  customerName: z.string().min(2, 'Customer name is required'),
  customerEmail: z.string().email('Valid email is required'),
  customerPhone: z.string().min(10, 'Valid phone number is required'),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  timeSlot: z.string().min(1, 'Time slot is required'),
  services: z.array(z.object({
    serviceId: z.string(),
    name: z.string(),
    price: z.number(),
    durationMinutes: z.number(),
  })).min(1, 'At least one service is required'),
  totalAmount: z.number().min(0),
  discountAmount: z.number().optional().default(0),
  couponCode: z.string().optional(),
  paymentMethod: z.enum(['ONLINE_RAZORPAY', 'PAY_AT_SALON']),
  customerNotes: z.string().optional(),
});

export const CouponCreateSchema = z.object({
  code: z.string().min(3).max(20).toUpperCase(),
  description: z.string().optional(),
  discountType: z.enum(['PERCENTAGE', 'FIXED']),
  discountValue: z.number().min(1),
  validUntil: z.string(),
  minOrderValue: z.number().optional().default(0),
  maxDiscount: z.number().optional(),
});

export const registerSchema = UserRegisterSchema;
export const loginSchema = UserLoginSchema;
export const bookingSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(10),
  serviceName: z.string().min(2),
  price: z.number().min(0),
  date: z.string(),
  time: z.string(),
  stylist: z.string(),
  paymentMethod: z.string().optional(),
  tokenAmount: z.number().optional(),
  balanceDue: z.number().optional(),
  paymentStatus: z.string().optional(),
  customerNotes: z.string().optional(),
});

