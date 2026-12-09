'use client';
import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, Upload, QrCode, Smartphone, ExternalLink, AlertCircle, ShieldCheck } from 'lucide-react';

export interface UpiPaymentDetails {
  upiId: string;
  payeeName: string;
  customQrImage?: string;
  instructions?: string;
}

interface UpiPaymentPanelProps {
  grandTotal: number;
  orderReferenceId: string;
  utr: string;
  onUtrChange: (val: string) => void;
  screenshot: string;
  onScreenshotChange: (val: string) => void;
  error?: string | null;
  upiSettings?: UpiPaymentDetails;
}

export const UpiPaymentPanel: React.FC<UpiPaymentPanelProps> = ({
  grandTotal,
  orderReferenceId,
  utr,
  onUtrChange,
  screenshot,
  onScreenshotChange,
  error,
  upiSettings,
}) => {
  const [generatedQr, setGeneratedQr] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const upiId = upiSettings?.upiId || 'snehalayaasilks@okaxis';
  const payeeName = upiSettings?.payeeName || 'Snehalaya Silks';
  const customQr = upiSettings?.customQrImage || '';

  // Generate UPI dynamic URI
  // upi://pay?pa=<UPI_ID>&pn=<PAYEE>&am=<AMOUNT>&cu=INR&tn=<NOTE>
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${grandTotal}&cu=INR&tn=${encodeURIComponent(orderReferenceId || 'Snehalayaa Silks Order')}`;

  useEffect(() => {
    if (customQr) {
      setGeneratedQr(customQr);
      return;
    }

    let isMounted = true;
    QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 1.5,
      color: {
        dark: '#3B0810',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (isMounted) setGeneratedQr(url);
      })
      .catch((err) => {
        console.error('QR generation failed:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [upiUri, customQr]);

  const handleCopyUpi = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setFileError('Screenshot size must be under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onScreenshotChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white border border-[#DFBD4F]/50 shadow-sm space-y-4 font-sans animate-in fade-in duration-200">
      <div className="flex items-center justify-between pb-3 border-b border-[#F0EAE1]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#5C0A19]/10 text-[#5C0A19] flex items-center justify-center font-bold">
            <QrCode className="w-4 h-4 text-[#5C0A19]" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-[#3B0810] tracking-wide">
              Instant UPI / QR Payment
            </h4>
            <p className="text-[11px] text-[#8C8479]">
              Scan with GPay, PhonePe, Paytm or any UPI app
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-[#FAF5F2] border border-[#E7DDCA] text-[11px] font-bold text-[#5C0A19]">
          ₹{grandTotal.toLocaleString('en-IN')}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* QR Code display */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FAF8F5] border border-[#E7DDCA]">
          <div className="p-2 bg-white rounded-xl shadow-xs border border-[#EFE8E4] w-[180px] h-[180px] flex items-center justify-center overflow-hidden">
            {generatedQr ? (
              <img
                src={generatedQr}
                alt="UPI Payment QR Code"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="animate-pulse text-xs text-[#8C8479]">Loading QR...</div>
            )}
          </div>

          <p className="mt-2 text-[10px] uppercase font-bold tracking-wider text-[#8C8479] text-center">
            Exact Amount: <span className="text-[#5C0A19] font-extrabold">₹{grandTotal.toLocaleString('en-IN')}</span> Auto-Filled
          </p>
        </div>

        {/* UPI ID + Mobile App Buttons */}
        <div className="md:col-span-7 space-y-3">
          {/* UPI ID Copy box */}
          <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E7DDCA] space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#8C8479] block">
              Official Merchant UPI ID:
            </label>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-bold text-xs sm:text-sm text-[#1A1A1A] select-all truncate">
                {upiId}
              </span>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#5C0A19] text-[#5C0A19] hover:text-white border border-[#DDD4C4] text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0 shadow-2xs"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-[10px] text-[#8A6A1F]">Payee: {payeeName}</p>
          </div>

          {/* Quick UPI App Deep Links (Mobile Friendly) */}
          <div className="space-y-1.5">
            <span className="text-[10.5px] font-semibold text-[#59524B] flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5 text-[#B89746]" /> Pay using your preferred app:
            </span>
            <div className="grid grid-cols-3 gap-2">
              <a
                href={upiUri}
                className="px-2 py-2 rounded-xl border border-[#DDD4C4] bg-white hover:bg-[#FAF8F5] text-center text-[11px] font-bold text-[#1A1A1A] transition shadow-2xs flex flex-col items-center justify-center gap-0.5"
              >
                <span className="text-[#4285F4]">GPay</span>
                <span className="text-[9px] text-[#8C8479] font-normal">Tap to pay</span>
              </a>
              <a
                href={upiUri}
                className="px-2 py-2 rounded-xl border border-[#DDD4C4] bg-white hover:bg-[#FAF8F5] text-center text-[11px] font-bold text-[#1A1A1A] transition shadow-2xs flex flex-col items-center justify-center gap-0.5"
              >
                <span className="text-[#5F259F]">PhonePe</span>
                <span className="text-[9px] text-[#8C8479] font-normal">Tap to pay</span>
              </a>
              <a
                href={upiUri}
                className="px-2 py-2 rounded-xl border border-[#DDD4C4] bg-white hover:bg-[#FAF8F5] text-center text-[11px] font-bold text-[#1A1A1A] transition shadow-2xs flex flex-col items-center justify-center gap-0.5"
              >
                <span className="text-[#00B9F1]">Paytm / Any</span>
                <span className="text-[9px] text-[#8C8479] font-normal">Tap to pay</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Inputs: UTR & Optional Screenshot */}
      <div className="pt-3 border-t border-[#F0EAE1] space-y-3">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3B0810] mb-1">
            UPI Transaction ID (UTR / Ref No.) <span className="text-[#9E1B2C]">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. 331298457192 (12-digit UTR)"
            value={utr}
            onChange={(e) => onUtrChange(e.target.value.trim())}
            className={`w-full h-10 px-3 rounded-xl bg-[#FAF8F5] border text-xs font-mono outline-none transition-colors ${
              error ? 'border-[#9E1B2C] focus:border-[#9E1B2C]' : 'border-[#DDD4C4] focus:border-[#5C0A19]'
            }`}
          />
          {error ? (
            <p className="text-[10.5px] text-[#9E1B2C] font-semibold mt-1 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {error}
            </p>
          ) : (
            <p className="text-[10px] text-[#8C8479] mt-1">
              You will find this 12-digit reference number in your UPI app receipt right after payment.
            </p>
          )}
        </div>

        {/* Optional Screenshot */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#59524B] mb-1">
            Payment Screenshot <span className="text-[#8C8479] font-normal text-[10px]">(Optional for priority dispatch)</span>
          </label>
          <div className="flex items-center gap-3">
            <label className="px-3 py-2 rounded-xl border border-[#DDD4C4] bg-[#FAF8F5] hover:bg-[#F2ECE4] text-xs font-semibold text-[#5C0A19] flex items-center gap-1.5 cursor-pointer transition shadow-2xs">
              <Upload className="w-3.5 h-3.5" />
              <span>{screenshot ? 'Replace Screenshot' : 'Upload Receipt'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {screenshot && (
              <div className="flex items-center gap-2">
                <img
                  src={screenshot}
                  alt="Receipt Preview"
                  className="w-8 h-8 rounded-lg object-cover border border-[#DFBD4F]"
                />
                <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-0.5">
                  <Check className="w-3 h-3" /> Attached
                </span>
                <button
                  type="button"
                  onClick={() => onScreenshotChange('')}
                  className="text-[10px] text-rose-600 hover:underline cursor-pointer ml-1"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
          {fileError && <p className="text-[10.5px] text-[#9E1B2C] mt-1">{fileError}</p>}
        </div>

        <div className="p-2.5 rounded-xl bg-[#FAF5F2] border border-[#E7DDCA] text-[10.5px] text-[#8A6A1F] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 text-[#B89746]" />
          <span>
            Every handloom order with UPI verification is checked by our sanctum audit desk before loom reservation.
          </span>
        </div>
      </div>
    </div>
  );
};

