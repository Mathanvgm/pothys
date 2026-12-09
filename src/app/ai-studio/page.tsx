import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AIStudio } from '@/components/ai/AIStudio';

export const metadata = {
  title: 'AI Studio — Visual Search, Style Advisor & Bridal Planner | Snehalayaa Silks',
  description:
    'Search sarees with a photo, get a complete look styled for you, and plan your whole bridal wardrobe with Snehalayaa Silks AI Studio.',
};

export default function AIStudioPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#14060b] text-white font-sans antialiased">
      <Header />
      <main className="flex-grow">
        <AIStudio />
      </main>
      <Footer />
    </div>
  );
}
