// ==============================================================================
// RRB SALON — ADVANCED BOOKING ENGINE & ATOMIC SLOT ALLOCATION
// ==============================================================================

export interface SlotAvailabilityRequest {
  date: string; // YYYY-MM-DD
  stylistId?: string;
  stylistName?: string;
  totalDurationMinutes: number;
}

export interface TimeSlot {
  time: string; // e.g. "10:00 AM"
  available: boolean;
  reason?: string;
}

export const SALON_OPENING_TIME = '09:00 AM';
export const SALON_CLOSING_TIME = '09:30 PM';
export const DEFAULT_SLOT_INTERVAL_MINUTES = 30;
export const DEFAULT_BUFFER_MINUTES = 15;
export const TIMEZONE = 'Asia/Kolkata';

// Standard 30-minute operational time slots
export const OPERATIONAL_TIME_SLOTS: string[] = [
  '09:00 AM', '09:30 AM',
  '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM',
  '01:00 PM', '01:30 PM',
  '02:00 PM', '02:30 PM',
  '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM',
  '05:00 PM', '05:30 PM',
  '06:00 PM', '06:30 PM',
  '07:00 PM', '07:30 PM',
  '08:00 PM', '08:30 PM', '09:00 PM',
];

/**
 * Converts "HH:MM AM/PM" to minutes from midnight
 */
export function timeStringToMinutes(timeStr: string): number {
  const parts = timeStr.trim().split(' ');
  if (parts.length !== 2) return 0;
  const [hoursStr, minutesStr] = parts[0].split(':');
  let hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  const period = parts[1].toUpperCase();

  if (period === 'PM' && hours < 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

/**
 * Converts minutes from midnight to "HH:MM AM/PM"
 */
export function minutesToTimeString(totalMinutes: number): string {
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  let hours12 = hours24 % 12;
  if (hours12 === 0) hours12 = 12;

  const paddedHours = hours12 < 10 ? `0${hours12}` : `${hours12}`;
  const paddedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;

  return `${paddedHours}:${paddedMinutes} ${period}`;
}

/**
 * Validates if a proposed appointment time range overlaps with any existing booking
 */
export function checkSlotCollision(
  proposedStartMin: number,
  proposedEndMin: number,
  existingBookings: Array<{ startMin: number; endMin: number }>
): boolean {
  for (const b of existingBookings) {
    // Collision condition: max(start1, start2) < min(end1, end2)
    if (Math.max(proposedStartMin, b.startMin) < Math.min(proposedEndMin, b.endMin)) {
      return true; // Overlap detected
    }
  }
  return false;
}

/**
 * Computes available booking slots considering existing reservations, buffer time, and duration
 */
export function computeAvailableSlots(
  existingBookings: Array<{ time: string; durationMinutes: number }>,
  requestedDurationMinutes: number,
  bufferMinutes = DEFAULT_BUFFER_MINUTES
): TimeSlot[] {
  const closingMin = timeStringToMinutes(SALON_CLOSING_TIME);

  const bookedIntervals = existingBookings.map((b) => {
    const start = timeStringToMinutes(b.time);
    const end = start + b.durationMinutes + bufferMinutes;
    return { startMin: start, endMin: end };
  });

  return OPERATIONAL_TIME_SLOTS.map((slot) => {
    const slotStartMin = timeStringToMinutes(slot);
    const slotEndMin = slotStartMin + requestedDurationMinutes;

    if (slotEndMin > closingMin) {
      return { time: slot, available: false, reason: 'Exceeds salon closing time' };
    }

    const hasCollision = checkSlotCollision(slotStartMin, slotEndMin, bookedIntervals);

    if (hasCollision) {
      return { time: slot, available: false, reason: 'Stylist busy / reserved' };
    }

    return { time: slot, available: true };
  });
}
