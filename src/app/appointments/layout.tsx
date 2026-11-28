import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Appointments | Rohit Royal Bridge',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AppointmentsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
