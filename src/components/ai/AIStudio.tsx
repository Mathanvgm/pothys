'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, CalendarDays, Check, Gem, ImagePlus, Lock, MessageCircle, Shirt, Sparkles, UploadCloud, Users, Wand2 } from 'lucide-react';
import { AIProductCard } from './AIProductCard';
import { OPEN_ASSISTANT_EVENT } from './AIAssistant';
import { COLOR_TABLE, formatINR } from '@/lib/ai/attributes';
import { PaletteColor, paletteFromFile, VisualMatch, visualSearch } from '@/lib/ai/visualSearch';
import { BODY_OPTIONS, BodyType, buildLook, Look, OCCASION_OPTIONS } from '@/lib/ai/styleAdvisor';
import { BRIDAL_EVENTS, BridalPlan, planBridal } from '@/lib/ai/bridal';
import type { Occasion } from '@/lib/ai/attributes';

type TabId = 'visual' | 'style' | 'bridal';

const TABS: { id: TabId; label: string; icon: React.ReactNode; blurb: string }[] = [
  { id: 'visual', label: 'Visual Search', icon: <Camera className="h-4 w-4" />, blurb: 'Upload a photo, find the saree' },
  { id: 'style', label: 'Style Advisor', icon: <Shirt className="h-4 w-4" />, blurb: 'A complete look, with reasons' },
  { id: 'bridal', label: 'Bridal Journey', icon: <Gem className="h-4 w-4" />, blurb: 'Plan the whole wedding wardrobe' },
];

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const fieldClass =
  'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/35 focus:border-[#C9A227]';
const labelClass = 'mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFBD4F]';

/* ------------------------------------------------------------------ */
/* 1. Visual search                                                    */
/* ------------------------------------------------------------------ */
const VisualSearchPanel: React.FC = () => {
  const [preview, setPreview] = useState<string | null>(null);
  const [palette, setPalette] = useState<PaletteColor[]>([]);
  const [matches, setMatches] = useState<VisualMatch[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Release the in-memory preview when it is replaced or the panel closes.
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFile = useCallback(async (file: File | undefined | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG or WebP).');
      return;
    }
    setError(null);
    setMatches([]);
    try {
      const { palette: pal, previewUrl } = await paletteFromFile(file);
      setPreview(previewUrl);
      setPalette(pal);
      if (!pal.length) {
        setError('We could not read colours from that photo — try one where the saree fills more of the frame.');
        return;
      }
      setProgress({ done: 0, total: 1 });
      const res = await visualSearch(pal, (done, total) => setProgress({ done, total }));
      setMatches(res);
      setProgress(null);
    } catch {
      setError('Something went wrong reading that image. Please try another photo.');
      setProgress(null);
    }
  }, []);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr]">
      <div>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
          aria-label="Upload a saree photo"
          className={`relative flex aspect-[4/5] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed text-center transition-colors ${
            dragging ? 'border-[#DFBD4F] bg-[#C9A227]/10' : 'border-white/20 bg-white/[0.03] hover:border-[#C9A227]/70'
          }`}
        >
          {preview ? (
            <img src={preview} alt="Your uploaded saree" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="px-8">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#C9A227]/15">
                <UploadCloud className="h-6 w-6 text-[#DFBD4F]" />
              </span>
              <p className="text-sm font-semibold text-white">Drop a saree photo here</p>
              <p className="mt-1 text-xs text-white/50">or click to browse · from Instagram, WhatsApp or your camera</p>
            </div>
          )}
          {progress && (
            <div className="absolute inset-x-0 bottom-0 bg-[#14060b]/85 p-4 backdrop-blur">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFBD4F]">Matching against our collection…</p>
              <div className="h-1 overflow-hidden rounded bg-white/15">
                <div className="h-full bg-[#C9A227] transition-[width] duration-200" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
              </div>
            </div>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />

        {palette.length > 0 && (
          <div className="mt-4">
            <span className={labelClass}>Colours we found</span>
            <div className="flex gap-2">
              {palette.map((c, i) => (
                <span
                  key={i}
                  className="h-9 w-9 rounded-full ring-2 ring-white/20"
                  style={{ backgroundColor: `rgb(${c.rgb.map(Math.round).join(',')})` }}
                  title={`rgb(${c.rgb.map(Math.round).join(', ')})`}
                />
              ))}
            </div>
          </div>
        )}

        <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-white/45">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A227]" />
          Your photo is analysed inside your browser. It is never uploaded or stored — closing this page discards it.
        </p>
        {error && <p className="mt-3 rounded-xl bg-red-500/15 px-3 py-2 text-xs text-red-200">{error}</p>}
      </div>

      <div>
        {matches.length > 0 ? (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Closest matches</h3>
              <span className="text-xs text-white/45">Ranked by colour similarity</span>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {matches.map((m, i) => (
                <motion.div key={m.item.product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, ease: EASE }}>
                  <AIProductCard item={m.item} badge={`${m.similarity}% match`} dark />
                </motion.div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] px-8 text-center">
            <ImagePlus className="mb-4 h-10 w-10 text-[#C9A227]/70" />
            <h3 className="text-lg font-bold text-white">Saw a saree you loved?</h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/55">
              Upload any photo and we will find the most similar sarees in our collection — no need to know what the weave is called.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Style advisor                                                    */
/* ------------------------------------------------------------------ */
const LookRow: React.FC<{ label: string; pick: string; why: string }> = ({ label, pick, why }) => (
  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
    <span className={labelClass}>{label}</span>
    <p className="text-sm font-semibold text-white">{pick}</p>
    <p className="mt-1 text-xs leading-relaxed text-white/55">{why}</p>
  </div>
);

const StyleAdvisorPanel: React.FC = () => {
  const [occasion, setOccasion] = useState<Occasion>('wedding');
  const [bodyType, setBodyType] = useState<BodyType>('average');
  const [colorHint, setColorHint] = useState<string>('');
  const [look, setLook] = useState<Look | null>(null);

  const colours = ['red', 'maroon', 'pink', 'yellow', 'green', 'blue', 'purple', 'cream'];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_1fr]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setLook(buildLook({ occasion, bodyType, colorHint: colorHint || undefined }));
        }}
        className="space-y-5 rounded-3xl border border-white/10 bg-white/[0.04] p-6"
      >
        <div>
          <label htmlFor="style-occasion" className={labelClass}>Occasion</label>
          <select id="style-occasion" value={occasion} onChange={(e) => setOccasion(e.target.value as Occasion)} className={fieldClass}>
            {OCCASION_OPTIONS.map((o) => (
              <option key={o.value} value={o.value} className="text-black">{o.label}</option>
            ))}
          </select>
        </div>

        <div>
          <span className={labelClass}>Build & height</span>
          <div className="grid grid-cols-4 gap-2">
            {BODY_OPTIONS.map((b) => (
              <button
                key={b.value}
                type="button"
                onClick={() => setBodyType(b.value)}
                className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  bodyType === b.value ? 'border-[#C9A227] bg-[#C9A227] text-[#14060b]' : 'border-white/15 text-white/80 hover:border-[#C9A227]/60'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className={labelClass}>Colour you are drawn to (optional)</span>
          <div className="flex flex-wrap gap-2">
            {colours.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColorHint(colorHint === c ? '' : c)}
                aria-label={c}
                title={c}
                className={`relative h-9 w-9 rounded-full ring-2 transition-transform hover:scale-110 cursor-pointer ${colorHint === c ? 'ring-[#DFBD4F] scale-110' : 'ring-white/20'}`}
                style={{ backgroundColor: `rgb(${COLOR_TABLE[c].rgb.join(',')})` }}
              >
                {colorHint === c && <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow" />}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9A227] to-[#DFBD4F] py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#14060b] transition-transform hover:scale-[1.02] cursor-pointer"
        >
          <Wand2 className="h-4 w-4" />
          Style me
        </button>
      </form>

      <div>
        <AnimatePresence mode="wait">
          {look ? (
            <motion.div key={JSON.stringify([occasion, bodyType, colorHint, look.base?.product.id])} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
              <h3 className="mb-4 text-lg font-bold text-white">{look.title}</h3>
              <div className="grid gap-5 md:grid-cols-[200px_1fr]">
                {look.base && <AIProductCard item={look.base} dark />}
                <div className="grid gap-3 sm:grid-cols-2">
                  <LookRow label="Blouse" {...look.blouse} />
                  <LookRow label="Jewellery" {...look.jewellery} />
                  <LookRow label="Footwear" {...look.footwear} />
                  <LookRow label="Hairstyle" {...look.hairstyle} />
                  <div className="sm:col-span-2">
                    <LookRow label="Drape for your build" {...look.drape} />
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-[#C9A227]/30 bg-[#C9A227]/[0.07] p-4">
                <span className={labelClass}>Why this works</span>
                <ul className="space-y-1.5 text-xs leading-relaxed text-white/70">
                  {look.reasoning.map((r, i) => (
                    <li key={i} className="flex gap-2"><Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[#DFBD4F]" />{r}</li>
                  ))}
                </ul>
              </div>

              {look.alternates.length > 0 && (
                <div className="mt-6">
                  <span className={labelClass}>Other sarees that would work</span>
                  <div className="grid grid-cols-3 gap-3">
                    {look.alternates.map((a) => (
                      <AIProductCard key={a.product.id} item={a} dark compact />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="empty" className="flex min-h-[280px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] px-8 text-center">
              <Shirt className="mb-4 h-10 w-10 text-[#C9A227]/70" />
              <h3 className="text-lg font-bold text-white">Your complete look, composed</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/55">
                Choose an occasion and we will pair a saree with the right blouse, jewellery, footwear and hairstyle — and tell you why.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Bridal journey                                                   */
/* ------------------------------------------------------------------ */
const fmtDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const BridalPanel: React.FC = () => {
  const defaultDate = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 4);
    return d.toISOString().slice(0, 10);
  })();

  const [name, setName] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [budget, setBudget] = useState(300000);
  const [eventIds, setEventIds] = useState<string[]>(['engagement', 'muhurtham', 'reception']);
  const [theme, setTheme] = useState('');
  const [family, setFamily] = useState(0);
  const [plan, setPlan] = useState<BridalPlan | null>(null);

  const toggle = (id: string) => setEventIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const themes = ['maroon', 'green', 'blue', 'pink', 'yellow', 'purple'];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!eventIds.length || !date) return;
          setPlan(planBridal({ weddingDate: date, budget, eventIds, theme: theme || undefined, familyMembers: family, name: name || undefined }));
        }}
        className="space-y-5 rounded-3xl border border-white/10 bg-white/[0.04] p-6"
      >
        <div>
          <label htmlFor="b-name" className={labelClass}>Your name (optional)</label>
          <input id="b-name" value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} placeholder="Bride's name" />
        </div>
        <div>
          <label htmlFor="b-date" className={labelClass}>Wedding date</label>
          <input id="b-date" type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} className={fieldClass} style={{ colorScheme: 'dark' }} />
        </div>
        <div>
          <label htmlFor="b-budget" className={labelClass}>Total saree budget · {formatINR(budget)}</label>
          <input id="b-budget" type="range" min={50000} max={2000000} step={10000} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full accent-[#C9A227]" />
        </div>
        <div>
          <span className={labelClass}>Functions</span>
          <div className="flex flex-wrap gap-2">
            {BRIDAL_EVENTS.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => toggle(ev.id)}
                className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  eventIds.includes(ev.id) ? 'border-[#C9A227] bg-[#C9A227] text-[#14060b]' : 'border-white/15 text-white/80 hover:border-[#C9A227]/60'
                }`}
              >
                {ev.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className={labelClass}>Colour theme (optional)</span>
          <div className="flex flex-wrap gap-2">
            {themes.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setTheme(theme === c ? '' : c)}
                aria-label={c}
                title={c}
                className={`relative h-9 w-9 rounded-full ring-2 transition-transform hover:scale-110 cursor-pointer ${theme === c ? 'ring-[#DFBD4F] scale-110' : 'ring-white/20'}`}
                style={{ backgroundColor: `rgb(${COLOR_TABLE[c].rgb.join(',')})` }}
              >
                {theme === c && <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow" />}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="b-family" className={labelClass}>Family members to coordinate · {family}</label>
          <input id="b-family" type="range" min={0} max={12} value={family} onChange={(e) => setFamily(Number(e.target.value))} className="w-full accent-[#C9A227]" />
        </div>
        <button
          type="submit"
          disabled={!eventIds.length}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9A227] to-[#DFBD4F] py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#14060b] transition-transform hover:scale-[1.02] disabled:opacity-40 cursor-pointer"
        >
          <CalendarDays className="h-4 w-4" />
          Plan my wardrobe
        </button>
      </form>

      <div>
        {plan ? (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { k: 'Budget', v: formatINR(budget) },
                { k: 'Picked so far', v: formatINR(plan.totalPlanned) },
                { k: 'Functions', v: String(plan.events.length) },
              ].map((s) => (
                <div key={s.k} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className={labelClass}>{s.k}</span>
                  <p className="text-xl font-bold text-white">{s.v}</p>
                </div>
              ))}
            </div>

            {plan.events.map((ev) => (
              <div key={ev.def.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-base font-bold text-white">{ev.def.label}</h4>
                  <span className="text-xs text-white/50">{fmtDate(ev.date)} · budget {formatINR(ev.budget)}</span>
                </div>
                <p className="mb-4 text-xs text-white/55">{ev.def.note}</p>
                {ev.picks.length ? (
                  <div className="grid grid-cols-3 gap-3">
                    {ev.picks.map((p, i) => (
                      <AIProductCard key={p.product.id} item={p} dark compact badge={i === 0 ? 'Top pick' : undefined} />
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl bg-white/5 px-4 py-3 text-xs text-white/60">
                    Nothing in the online collection fits this share of the budget — our stylists can arrange pieces from the showroom.
                  </p>
                )}
              </div>
            ))}

            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
              <h4 className="mb-4 text-base font-bold text-white">Your timeline</h4>
              <ol className="space-y-3">
                {plan.reminders.map((r, i) => (
                  <li key={i} className="flex gap-3">
                    <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${r.urgent ? 'bg-red-400' : 'bg-[#C9A227]'}`} />
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {r.title} <span className="font-normal text-white/45">· {fmtDate(r.date)}</span>
                        {r.urgent && <span className="ml-2 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-red-200">Due now</span>}
                      </p>
                      <p className="text-xs text-white/55">{r.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {plan.familyTip && (
              <div className="flex gap-3 rounded-2xl border border-[#C9A227]/30 bg-[#C9A227]/[0.07] p-4 text-xs leading-relaxed text-white/75">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#DFBD4F]" />
                {plan.familyTip}
              </div>
            )}

            <a
              href={plan.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full bg-[#1FA855] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#188a45]"
            >
              <MessageCircle className="h-4 w-4" />
              Share this plan with a bridal stylist
            </a>
          </motion.div>
        ) : (
          <div className="flex min-h-[280px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] px-8 text-center">
            <Gem className="mb-4 h-10 w-10 text-[#C9A227]/70" />
            <h3 className="text-lg font-bold text-white">More than one saree</h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/55">
              Tell us your date, budget and functions. We split the budget across every event, pick sarees for each, and build a timeline with reminders.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Studio shell                                                        */
/* ------------------------------------------------------------------ */
export const AIStudio: React.FC = () => {
  const [tab, setTab] = useState<TabId>('visual');

  useEffect(() => {
    const fromHash = window.location.hash.replace('#', '') as TabId;
    if (TABS.some((t) => t.id === fromHash)) setTab(fromHash);
  }, []);

  const select = (id: TabId) => {
    setTab(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <section className="relative overflow-hidden bg-[#14060b] pb-24 pt-32 text-white">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-[360px] w-[760px] -translate-x-1/2 rounded-full bg-[#C9A227]/10 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#C9A227]">
            <Sparkles className="h-3.5 w-3.5" /> Snehalayaa AI Studio
          </p>
          <h1 className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
            Find, style and plan — <span className="text-[#DFBD4F]">with a little help.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            Search with a photo, get a complete look composed for you, or plan every saree for the whole wedding season. Prefer to just chat?
          </p>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_ASSISTANT_EVENT))}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#C9A227]/60 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#DFBD4F] transition-colors hover:bg-[#C9A227] hover:text-[#14060b] cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" /> Talk to the AI stylist
          </button>
        </div>

        <div role="tablist" aria-label="AI features" className="mb-8 grid gap-3 sm:grid-cols-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => select(t.id)}
              className={`flex items-center gap-3 rounded-2xl border px-5 py-4 text-left transition-colors cursor-pointer ${
                tab === t.id ? 'border-[#C9A227] bg-[#C9A227]/10' : 'border-white/10 bg-white/[0.03] hover:border-white/25'
              }`}
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-full ${tab === t.id ? 'bg-[#C9A227] text-[#14060b]' : 'bg-white/10 text-[#DFBD4F]'}`}>{t.icon}</span>
              <span>
                <span className="block text-sm font-bold">{t.label}</span>
                <span className="block text-xs text-white/50">{t.blurb}</span>
              </span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}>
            {tab === 'visual' && <VisualSearchPanel />}
            {tab === 'style' && <StyleAdvisorPanel />}
            {tab === 'bridal' && <BridalPanel />}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
