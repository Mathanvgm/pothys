import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SignUpPageClient } from './SignUpPageClient';

export const metadata: Metadata = {
  title: 'Create Account | Snehalayaa Silks',
  description: 'Create your Snehalayaa Silks patron account to enjoy complimentary insured shipping, bespoke pit-loom tracking, and bridal wishlist synchronization.',
};

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-[#5C1A2B] font-heading text-lg">
          Loading Account Registration...
        </div>
      }
    >
      <SignUpPageClient />
    </Suspense>
  );
}
