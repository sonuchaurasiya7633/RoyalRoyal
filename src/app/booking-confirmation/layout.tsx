import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Booking Confirmation | Rohit Royal Bridge',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function BookingConfirmationLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
