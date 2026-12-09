'use client';
import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export const SignInPageClient: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const redirectUrl = searchParams.get('redirect');
    const destination = redirectUrl ? `/?auth=signin&redirect=${encodeURIComponent(redirectUrl)}` : '/?auth=signin';
    router.replace(destination);
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-[#5C1A2B] font-heading text-lg">
      Loading Sign In...
    </div>
  );
};

export default SignInPageClient;
