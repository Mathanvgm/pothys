import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { getAllPages, getPageBySlug } from '@/data/catalog';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllPages().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getPageBySlug(slug);
  return {
    title: page ? `${page.title} — Pothys Heritage` : 'Information — Pothys Heritage',
    description: page?.summary || 'Pothys Heritage information and customer care.',
  };
}

export default async function DynamicInfoPage({ params }: Props) {
  const { slug } = await params;
  const page = getPageBySlug(slug);
  const allPages = getAllPages();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151413]">
      <Header />

      <main className="flex-grow max-w-4xl w-full mx-auto px-6 py-12 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#7A1C24] hover:underline underline-offset-4 mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>

        {page ? (
          <article className="bg-white border border-[#E8E2DA] p-8 sm:p-12">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#7A1C24] mb-2">
              Pothys Heritage
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#151413] mb-8">{page.title}</h1>
            {page.bodyHtml ? (
              <div
                className="prose prose-sm max-w-none text-[#44403C] leading-relaxed space-y-4 [&_a]:text-[#7A1C24] [&_a]:underline"
                dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
              />
            ) : (
              <p className="text-sm text-[#66625C] leading-relaxed">
                Visit our flagship stores or contact Pothys Heritage concierge for assistance with{' '}
                {page.title}.
              </p>
            )}
          </article>
        ) : (
          <div className="bg-white border border-[#E8E2DA] p-8 sm:p-12">
            <h1 className="font-serif text-3xl mb-4">Explore Pothys Pages</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              {allPages.map((p) => (
                <Link
                  key={p.slug}
                  href={`/pages/${p.slug}`}
                  className="p-4 border border-[#E8E2DA] hover:border-[#7A1C24] text-sm font-medium transition-colors"
                >
                  {p.title}
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
