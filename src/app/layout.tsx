import type { Metadata } from 'next';
import './globals.css';
import { MiniCartDrawer } from '@/components/MiniCartDrawer';
import { WishlistDrawer } from '@/components/WishlistDrawer';
import { ToastContainer } from '@/components/ToastContainer';
import { MotionProvider } from '@/components/MotionProvider';
import { StoreProvider } from '@/context/StoreContext';
import { AuthProvider } from '@/context/AuthContext';
import { AuthPortalProvider } from '@/context/AuthPortalContext';
import { AuthPortalModal } from '@/components/auth/AuthPortalModal';
import { AIAssistant } from '@/components/ai/AIAssistant';

export const metadata: Metadata = {
  title: 'Pothys Heritage — Pure Silk Sarees, Ethnic Wear & Men’s Runway',
  description:
    'Explore Samudrika Pattu, Parampara Pattu, Vasundhara Pattu, Kanchipuram silks, women’s ethnic wear, kids wear, and the interactive Men’s Runway collection.',
  keywords: [
    'pothys',
    'samudrika pattu',
    'parampara pattu',
    'kanchipuram silk sarees',
    'bridal sarees',
    'mens runway',
    'ethnic wear',
  ],
  openGraph: {
    title: 'Pothys Heritage — The Palace of Pure Silks & Traditional Attire',
    description:
      'Authentic Kanchipuram pure silk sarees, women’s collections, and the interactive Men’s Runway experience.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600&family=Cormorant:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@400&family=Montserrat:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#FAF8F5] text-[#151413] font-sans antialiased selection:bg-[#7A1C24]/15 selection:text-[#7A1C24]">
        <StoreProvider>
          <AuthProvider>
            <AuthPortalProvider>
              <MotionProvider>
                {children}
                <MiniCartDrawer />
                <WishlistDrawer />
                <ToastContainer />
                <AuthPortalModal />
                <AIAssistant />
              </MotionProvider>
            </AuthPortalProvider>
          </AuthProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
