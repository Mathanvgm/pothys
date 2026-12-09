import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SignInPageClient } from './SignInPageClient';

export const metadata: Metadata = {
  title: 'Sign In | Snehalayaa Silks',
  description: 'Sign in to your Snehalayaa Silks patron account to track handloom saree orders, access your bridal wishlist, and manage bespoke requests.',
};

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-[#5C1A2B] font-heading text-lg">
          Loading Sign In...
        </div>
      }
    >
      <SignInPageClient />
    </Suspense>
  );
}
