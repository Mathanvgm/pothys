'use client';
import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginRedirectClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const redirectParam = searchParams.get('redirect');
    const destination = redirectParam
      ? `/signin?redirect=${encodeURIComponent(redirectParam)}`
      : '/signin';
    router.replace(destination);
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-[#5C1A2B] font-heading text-lg">
      Redirecting to Sign In...
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-[#5C1A2B] font-heading text-lg">
          Loading...
        </div>
      }
    >
      <LoginRedirectClient />
    </Suspense>
  );
}
