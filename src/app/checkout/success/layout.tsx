import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Order Success | La Masia Store',
  description: 'Thank you for your order',
};

export default function OrderSuccessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
} 