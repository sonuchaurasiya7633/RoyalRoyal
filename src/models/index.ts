// ==============================================================================
// RRB SALON — MONGOOSE DATA MODELS
// ==============================================================================
import mongoose, { Schema, Model } from 'mongoose';

// ─── 1. USER SCHEMA ──────────────────────────────────────────────────────────
export type AppRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'STAFF' | 'SERVICE_PROVIDER' | 'CUSTOMER';

const UserSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, select: false },
  phone: { type: String, trim: true },
  role: {
    type: String,
    enum: ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF', 'SERVICE_PROVIDER', 'CUSTOMER'],
    default: 'CUSTOMER',
    index: true,
  },
  avatar: { type: String, default: '' },
  firebaseUid: { type: String, sparse: true, index: true },
  isEmailVerified: { type: Boolean, default: false },
  isBlocked: { type: Boolean, default: false },
  isFirstLogin: { type: Boolean, default: false },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date },
  lastLogin: { type: Date },
}, { timestamps: true });

// ─── 2. SERVICE & CATEGORY SCHEMA ─────────────────────────────────────────────
const ServiceSchema = new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  categoryId: { type: String, required: true, index: true },
  categoryName: { type: String, required: true },
  description: { type: String, required: true },
  shortDescription: { type: String },
  price: { type: Number, required: true, min: 0 },
  discountedPrice: { type: Number, min: 0 },
  durationMinutes: { type: Number, required: true, default: 45 },
  images: [{ type: String }],
  coverImage: { type: String },
  tags: [{ type: String }],
  availableLocations: [{ type: String }],
  capacityPerSlot: { type: Number, default: 2 },
  isActive: { type: Boolean, default: true, index: true },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

const CategorySchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String },
  icon: { type: String },
  image: { type: String },
  sortOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// ─── 3. BOOKING SCHEMA ────────────────────────────────────────────────────────
export type BookingWorkflowStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'AWAITING_PAYMENT'
  | 'RESCHEDULED'
  | 'CANCELLED'
  | 'REJECTED'
  | 'NO_SHOW';

const BookingTimelineSchema = new Schema({
  status: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  note: { type: String },
  performedBy: { type: String, default: 'SYSTEM' },
}, { _id: false });

const BookingSchema = new Schema({
  bookingReference: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true, index: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  customerPhone: { type: String, required: true },
  salonId: { type: String, required: true, index: true },
  salonName: { type: String, required: true },
  salonAddress: { type: String },
  scheduledDate: { type: String, required: true, index: true }, // YYYY-MM-DD
  timeSlot: { type: String, required: true }, // e.g. "11:00 AM"
  services: [{
    serviceId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    durationMinutes: { type: Number, required: true },
  }],
  totalAmount: { type: Number, required: true },
  discountAmount: { type: Number, default: 0 },
  couponCode: { type: String },
  finalPayable: { type: Number, required: true },
  tokenAmount: { type: Number, default: 0 },
  balanceDue: { type: Number, default: 0 },
  extendedMinutes: { type: Number, default: 0 },
  isViewedByAdmin: { type: Boolean, default: false },
  paymentMethod: { type: String, enum: ['ONLINE_RAZORPAY', 'PAY_AT_SALON', 'TOKEN_ADVANCE'], default: 'ONLINE_RAZORPAY' },
  paymentStatus: {
    type: String,
    enum: ['PENDING', 'PROCESSING', 'PAID', 'PARTIALLY_PAID', 'FAILED', 'EXPIRED', 'CANCELLED', 'REFUND_PENDING', 'PARTIALLY_REFUNDED', 'REFUNDED'],
    default: 'PENDING',
    index: true,
  },
  bookingStatus: {
    type: String,
    enum: ['PENDING', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'AWAITING_PAYMENT', 'RESCHEDULED', 'CANCELLED', 'REJECTED', 'NO_SHOW'],
    default: 'PENDING',
    index: true,
  },
  assignedStaffId: { type: String },
  assignedStaffName: { type: String },
  assignedFreelancerId: { type: String },
  razorpayOrderId: { type: String, sparse: true, index: true },
  razorpayPaymentId: { type: String, sparse: true, index: true },
  customerNotes: { type: String },
  adminNotes: { type: String },
  timeline: [BookingTimelineSchema],
}, { timestamps: true });

// ─── 4. PAYMENT & REFUND SCHEMA ───────────────────────────────────────────────
const PaymentSchema = new Schema({
  paymentId: { type: String, required: true, unique: true, index: true },
  bookingReference: { type: String, required: true, index: true },
  userId: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: {
    type: String,
    enum: ['PENDING', 'PROCESSING', 'PAID', 'FAILED', 'EXPIRED', 'CANCELLED', 'REFUNDED'],
    default: 'PENDING',
    index: true,
  },
  razorpayOrderId: { type: String, required: true },
  razorpayPaymentId: { type: String },
  razorpaySignature: { type: String },
  paymentMethod: { type: String },
  bank: { type: String },
  wallet: { type: String },
  vpa: { type: String },
  receiptNumber: { type: String },
  rawWebhookData: { type: Schema.Types.Mixed },
}, { timestamps: true });

const RefundSchema = new Schema({
  refundId: { type: String, required: true, unique: true, index: true },
  paymentId: { type: String, required: true },
  bookingReference: { type: String, required: true },
  amount: { type: Number, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['PENDING', 'PROCESSED', 'FAILED'], default: 'PENDING' },
  processedBy: { type: String },
  razorpayRefundId: { type: String },
}, { timestamps: true });

// ─── 5. INVOICE SCHEMA ────────────────────────────────────────────────────────
const InvoiceSchema = new Schema({
  invoiceNumber: { type: String, required: true, unique: true, index: true },
  bookingReference: { type: String, required: true, index: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  customerPhone: { type: String },
  companyName: { type: String, default: 'RohitRoyal Saloon Private Limited' },
  companyGSTIN: { type: String, default: '07AAAAA0000A1Z5' },
  subtotal: { type: Number, required: true },
  taxRate: { type: Number, default: 18 }, // 18% GST (9% CGST + 9% SGST)
  taxAmount: { type: Number, required: true },
  discountAmount: { type: Number, default: 0 },
  totalPaid: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
  paymentReference: { type: String },
  invoiceDate: { type: Date, default: Date.now },
  pdfUrl: { type: String },
}, { timestamps: true });

// ─── 6. NOTIFICATION SCHEMA ───────────────────────────────────────────────────
const NotificationSchema = new Schema({
  recipientId: { type: String, required: true, index: true },
  recipientRole: { type: String, required: true, index: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['BOOKING', 'PAYMENT', 'COMPLAINT', 'SYSTEM', 'FREELANCER', 'REFUND'],
    default: 'SYSTEM',
  },
  read: { type: Boolean, default: false, index: true },
  link: { type: String },
  deviceToken: { type: String },
  pushSent: { type: Boolean, default: false },
}, { timestamps: true });

// ─── 7. COUPON, REVIEW & MEDIA SCHEMAS ─────────────────────────────────────────
const CouponSchema = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  description: { type: String },
  discountType: { type: String, enum: ['PERCENTAGE', 'FIXED'], required: true },
  discountValue: { type: Number, required: true, min: 0 },
  minOrderValue: { type: Number, default: 0 },
  maxDiscount: { type: Number },
  validFrom: { type: Date, default: Date.now },
  validUntil: { type: Date, required: true },
  usageLimit: { type: Number, default: 1000 },
  timesUsed: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true, index: true },
}, { timestamps: true });

const ReviewSchema = new Schema({
  bookingReference: { type: String, required: true },
  salonId: { type: String, required: true },
  serviceId: { type: String },
  userId: { type: String, required: true },
  customerName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  isVerifiedPurchase: { type: Boolean, default: true },
  isApproved: { type: Boolean, default: true },
}, { timestamps: true });

const MediaSchema = new Schema({
  publicId: { type: String, required: true, unique: true },
  secureUrl: { type: String, required: true },
  format: { type: String },
  resourceType: { type: String, default: 'image' },
  sizeBytes: { type: Number },
  folder: { type: String, default: 'rohitroyal' },
  altText: { type: String },
  uploadedBy: { type: String },
}, { timestamps: true });

const EnquirySchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['NEW', 'IN_PROGRESS', 'RESOLVED'], default: 'NEW' },
  adminReply: { type: String },
}, { timestamps: true });

const AuditLogSchema = new Schema({
  action: { type: String, required: true },
  performedBy: { type: String, required: true },
  entityType: { type: String, required: true },
  entityId: { type: String },
  details: { type: Schema.Types.Mixed },
  ipAddress: { type: String },
}, { timestamps: true });

const CMSContentSchema = new Schema({
  key: { type: String, required: true, unique: true, index: true },
  data: { type: Schema.Types.Mixed },
  value: { type: Schema.Types.Mixed },
  updatedBy: { type: String, default: 'CMS_ADMIN' },
  updatedAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true, strict: false });

// Prevent duplicate models during Next.js Hot Reloading
export const UserModel = (mongoose.models.User as Model<any>) || mongoose.model('User', UserSchema);
export const ServiceModel = (mongoose.models.Service as Model<any>) || mongoose.model('Service', ServiceSchema);
export const CategoryModel = (mongoose.models.Category as Model<any>) || mongoose.model('Category', CategorySchema);
export const BookingModel = (mongoose.models.Booking as Model<any>) || mongoose.model('Booking', BookingSchema);
export const PaymentModel = (mongoose.models.Payment as Model<any>) || mongoose.model('Payment', PaymentSchema);
export const RefundModel = (mongoose.models.Refund as Model<any>) || mongoose.model('Refund', RefundSchema);
export const InvoiceModel = (mongoose.models.Invoice as Model<any>) || mongoose.model('Invoice', InvoiceSchema);
export const NotificationModel = (mongoose.models.Notification as Model<any>) || mongoose.model('Notification', NotificationSchema);
export const CouponModel = (mongoose.models.Coupon as Model<any>) || mongoose.model('Coupon', CouponSchema);
export const ReviewModel = (mongoose.models.Review as Model<any>) || mongoose.model('Review', ReviewSchema);
export const MediaModel = (mongoose.models.Media as Model<any>) || mongoose.model('Media', MediaSchema);
export const EnquiryModel = (mongoose.models.Enquiry as Model<any>) || mongoose.model('Enquiry', EnquirySchema);
export const AuditLogModel = (mongoose.models.AuditLog as Model<any>) || mongoose.model('AuditLog', AuditLogSchema);
export const CMSContentModel = (mongoose.models.CMSContent as Model<any>) || mongoose.model('CMSContent', CMSContentSchema);
