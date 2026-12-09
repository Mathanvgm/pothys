'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Headset,
  Maximize2,
  Minimize2,
  Send,
  X,
} from 'lucide-react';
import { AIProductCard } from './AIProductCard';
import { Criteria, emptyCriteria, respond } from '@/lib/ai/assistant';
import type { EnrichedProduct } from '@/lib/ai/attributes';

interface Msg {
  id: number;
  from: 'user' | 'bot';
  text: string;
  products?: EnrichedProduct[];
  chips?: string[];
  handoff?: { label: string; href: string };
}

export const OPEN_ASSISTANT_EVENT = 'snehalayaa:open-assistant';

const WELCOME: Msg = {
  id: 0,
  from: 'bot',
  text: 'Namaste! Welcome to Pothys Assist. Ask me about Kanchipuram silks, wedding sarees, kurtis, men’s wear, shipping, or stores.',
  chips: ['Wedding saree', 'Samudrika Pattu', 'Under ₹10,000', 'Store locator'],
};

export const AIAssistant: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [started, setStarted] = useState(false);
  const [phone, setPhone] = useState('');
  const [introMsg, setIntroMsg] = useState('');
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);

  const criteriaRef = useRef<Criteria>(emptyCriteria());
  const idRef = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_ASSISTANT_EVENT, handler);
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, handler);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, typing, open, started]);

  useEffect(() => {
    if (open && started) {
      window.setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [open, started]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    const userMsg: Msg = { id: idRef.current++, from: 'user', text: trimmed };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setTyping(true);

    window.setTimeout(() => {
      const reply = respond(trimmed, criteriaRef.current);
      criteriaRef.current = reply.criteria;
      setMessages((m) => [
        ...m,
        {
          id: idRef.current++,
          from: 'bot',
          text: reply.text,
          products: reply.products,
          chips: reply.chips,
          handoff: reply.handoff,
        },
      ]);
      setTyping(false);
    }, 380);
  };

  const handleStartChat = (e: React.FormEvent) => {
    e.preventDefault();
    setStarted(true);
    if (introMsg.trim()) {
      const initial = introMsg.trim();
      setIntroMsg('');
      send(initial);
    }
  };

  return (
    <>
      {/* Green Floating Launcher matching Pothys.com */}
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            onClick={() => setOpen(true)}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            aria-label="Chat with Pothys Assist"
            className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-[#1D831C] text-white shadow-[0_8px_28px_rgba(29,131,28,0.42)] flex flex-col items-center justify-center border-2 border-white cursor-pointer"
          >
            <Headset className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Pothys Assist - Website Widget */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed bottom-5 right-5 z-50 flex flex-col overflow-hidden rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.24)] border border-[#B9DFBA] ${
              expanded
                ? 'w-[min(94vw,460px)] h-[min(86vh,680px)]'
                : 'w-[min(92vw,370px)] h-[min(82vh,540px)]'
            }`}
            style={{
              background:
                'linear-gradient(155deg, #F4FBF4 0%, #C6ECC8 48%, #A2E0A6 100%)',
            }}
          >
            {/* Top Controls */}
            <div className="flex items-center justify-end gap-2 px-4 pt-3 text-[#2E4F2E]">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-label={expanded ? 'Restore chat size' : 'Expand chat'}
                className="w-7 h-7 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
              >
                {expanded ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Minimize chat"
                className="w-7 h-7 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {!started ? (
              /* Pre-chat form matching Pothys Assist screenshot */
              <div className="flex-1 flex flex-col justify-between px-4 pb-4">
                <div className="flex flex-col items-center pt-1 pb-4">
                  <div className="w-12 h-12 rounded-full bg-[#1D831C] text-white font-semibold text-base flex items-center justify-center shadow-sm">
                    PA
                  </div>
                  <h2 className="mt-3 text-xl font-semibold text-[#1A1A1A] tracking-tight">
                    Pothys Assist - Website
                  </h2>
                </div>

                <form
                  onSubmit={handleStartChat}
                  className="bg-white rounded-2xl p-4 shadow-[0_8px_24px_rgba(0,0,0,0.08)] space-y-3.5"
                >
                  <div className="space-y-1.5">
                    <label
                      htmlFor="pothys-assist-phone"
                      className="block text-xs font-medium text-[#2A2A2A]"
                    >
                      Phone number
                    </label>
                    <input
                      id="pothys-assist-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91-9876543210"
                      className="w-full rounded-lg border-2 border-[#1D831C]/75 px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-[#9CA3AF] outline-none focus:border-[#1D831C]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="pothys-assist-msg"
                      className="block text-xs font-medium text-[#2A2A2A]"
                    >
                      Message
                    </label>
                    <textarea
                      id="pothys-assist-msg"
                      rows={3}
                      value={introMsg}
                      onChange={(e) => setIntroMsg(e.target.value)}
                      placeholder="Ask us anything..."
                      className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-[#9CA3AF] outline-none focus:border-[#1D831C] resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1D831C] hover:bg-[#166815] text-white font-semibold text-sm py-2.5 transition-colors cursor-pointer"
                  >
                    <span>Start chat</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <p className="text-center text-[11px] text-[#3B523B] pt-3 flex items-center justify-center gap-1">
                  <span>Powered by</span>
                  <span className="font-bold text-[#1A1A1A] tracking-tight">LimeChat</span>
                </p>
              </div>
            ) : (
              /* Active Interactive Chat View */
              <div className="flex-1 flex flex-col min-h-0 px-3 pb-3">
                <div className="flex items-center justify-between px-2 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#1D831C] text-white font-semibold text-xs flex items-center justify-center">
                      PA
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1A1A1A]">
                        Pothys Assist - Website
                      </p>
                      <p className="text-[10px] text-[#2E5A2E]">
                        {phone ? `Connected (${phone})` : 'Online · Instant Saree Stylist'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close chat"
                    className="w-6 h-6 rounded-full hover:bg-black/5 flex items-center justify-center text-[#2E4F2E] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex-1 bg-white/95 rounded-2xl p-3 overflow-y-auto space-y-3 shadow-inner">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        m.from === 'user' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                          m.from === 'user'
                            ? 'bg-[#1D831C] text-white rounded-br-xs'
                            : 'bg-[#F2F7F2] text-[#1A1A1A] rounded-bl-xs'
                        }`}
                      >
                        {m.text}
                      </div>

                      {m.products && m.products.length > 0 && (
                        <div className="mt-2 grid grid-cols-2 gap-2 w-full">
                          {m.products.slice(0, 4).map((p) => (
                            <AIProductCard key={p.product.id} item={p} compact />
                          ))}
                        </div>
                      )}

                      {m.chips && m.chips.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {m.chips.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => send(c)}
                              className="px-2.5 py-1 rounded-full bg-[#E8F6E8] text-[#166815] text-[10.5px] font-medium hover:bg-[#D1EDD2] transition-colors cursor-pointer"
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                      )}

                      {m.handoff && (
                        <a
                          href={m.handoff.href}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D831C] hover:underline"
                        >
                          {m.handoff.label} →
                        </a>
                      )}
                    </div>
                  ))}

                  {typing && (
                    <div className="text-[11px] text-[#5B725B] italic px-1">
                      Pothys Assist is typing…
                    </div>
                  )}
                  <div ref={endRef} />
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    send(input);
                  }}
                  className="mt-2.5 flex items-center gap-2 bg-white rounded-full px-3 py-1.5 shadow-sm border border-[#D1E8D2]"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about sarees, price, shipping…"
                    className="flex-1 bg-transparent text-xs text-[#1A1A1A] placeholder:text-[#9CA3AF] outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="w-8 h-8 rounded-full bg-[#1D831C] text-white flex items-center justify-center hover:bg-[#166815] transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
