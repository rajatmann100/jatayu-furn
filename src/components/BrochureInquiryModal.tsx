import React, { useState } from 'react';
import { Check, Copy, Instagram, Printer, X } from 'lucide-react';
import {
  FinishId,
  MeasurementUnit,
  ProductBrochureSpec,
} from '../types/product';
import { formatLength, formatPriceINR } from '../utils/units';

interface BrochureInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductBrochureSpec;
  activeFinish: FinishId;
  unit: MeasurementUnit;
}

export const BrochureInquiryModal: React.FC<BrochureInquiryModalProps> = ({
  isOpen,
  onClose,
  product,
  activeFinish,
  unit,
}) => {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [clientName, setClientName] = useState('');
  const [city, setCity] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const variant = product.finishes[activeFinish];
  const d = product.dimensionsMm;

  const specSummaryText = [
    `JATAYU FURNITURE — ${product.editionNumber}`,
    `Model: ${product.name}`,
    `Finish: ${variant.name} (SKU: ${variant.sku})`,
    `Upholstery: ${variant.upholsteryName}`,
    `Mattress Standard: King 78" × 72" (${formatLength(d.mattressLengthMm, unit)} × ${formatLength(d.mattressWidthMm, unit)})`,
    `Overall Footprint: ${formatLength(d.overallLengthMm, unit)} L × ${formatLength(d.overallWidthMm, unit)} W × ${formatLength(d.headboardHeightMm, unit)} H`,
    `Indicative Atelier Price: ${formatPriceINR(product.commerce.indicativePriceINR)} (${product.commerce.leadTimeWeeks})`,
  ].join('\n');

  const handleCopySpec = async () => {
    await navigator.clipboard.writeText(specSummaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[#DED8CE] bg-[#FAF8F4] p-6 shadow-2xl sm:rounded-3xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] tracking-widest text-[#78716C] uppercase">
              Brochure Mode · Pre-Commerce Preview
            </span>
            <h3 className="mt-1 font-serif text-2xl font-medium text-[#1C1917] sm:text-3xl">
              Commission & Spec Sheet Dossier
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#DED8CE] p-2 text-[#57534E] transition hover:bg-[#ECE6DD] hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selected Configuration Summary Card */}
        <div className="mt-5 rounded-2xl border border-[#E2DCD2] bg-[#F2EDE4] p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="h-8 w-8 shrink-0 rounded-full border border-black/20 shadow-inner"
                style={{ backgroundColor: variant.swatchHex }}
              />
              <div>
                <p className="text-sm font-semibold text-[#1C1917]">
                  {product.name} · {variant.name}
                </p>
                <p className="font-mono text-[11px] text-[#57534E]">
                  SKU {variant.sku} · Footprint {formatLength(d.overallLengthMm, unit)} ×{' '}
                  {formatLength(d.overallWidthMm, unit)}
                </p>
              </div>
            </div>
            <span className="font-mono text-sm font-medium text-[#1C1917]">
              {formatPriceINR(product.commerce.indicativePriceINR)}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 border-t border-[#DFD8CC] pt-3">
            <button
              type="button"
              onClick={handleCopySpec}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CEC2] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#292524] transition hover:bg-[#EAE3D8]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied Spec Summary' : 'Copy Spec Summary'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                setTimeout(() => window.print(), 200);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CEC2] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#292524] transition hover:bg-[#EAE3D8]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save PDF Brochure</span>
            </button>
          </div>
        </div>

        {/* Future Meta / Instagram Commerce Notice */}
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#E5DEC9] bg-[#F7F3E8] p-3.5 text-xs text-[#57534E]">
          <Instagram className="mt-0.5 h-4 w-4 shrink-0 text-[#1C1917]" />
          <div>
            <p className="font-medium text-[#1C1917]">
              Direct Checkout Disconnected (Brochure Mode Active)
            </p>
            <p className="mt-0.5 leading-relaxed">
              Online checkout and Meta Commerce / Instagram Shop ordering ({product.commerce.instagramHandle}) are intentionally turned off while this digital brochure is in review. You can log a sample atelier inquiry below.
            </p>
          </div>
        </div>

        {submitted ? (
          <div className="mt-5 rounded-2xl border border-emerald-800/20 bg-emerald-950/5 p-5 text-center">
            <p className="font-serif text-xl font-medium text-[#1C1917]">
              Configuration Saved Locally
            </p>
            <p className="mt-1 text-sm text-[#57534E]">
              {clientName ? `Thank you, ${clientName}. ` : ''}
              Your {variant.name} Garud King specification ({variant.sku}) is ready. Once Meta API / Instagram Shop checkout is connected, inquiries and direct orders will route automatically.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="mt-4 rounded-full bg-[#1C1917] px-5 py-2 text-xs font-medium text-[#FAF8F4]"
            >
              Return to Brochure
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] text-[#57534E] uppercase">
                  Client / Architect Name
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="mt-1 w-full rounded-xl border border-[#D6CFC3] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] outline-none focus:border-[#1C1917]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] text-[#57534E] uppercase">
                  Delivery City & Floor
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru · 4th Floor Lift"
                  className="mt-1 w-full rounded-xl border border-[#D6CFC3] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] outline-none focus:border-[#1C1917]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] text-[#57534E] uppercase">
                WhatsApp / Email / Instagram Handle
              </label>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+91 98XXX XXXXX or @handle"
                className="mt-1 w-full rounded-xl border border-[#D6CFC3] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] outline-none focus:border-[#1C1917]"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] text-[#57534E] uppercase">
                Custom Mattress / Timber Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Standard 78×72 King mattress, request timber swatch box..."
                className="mt-1 w-full rounded-xl border border-[#D6CFC3] bg-white px-3.5 py-2 text-sm text-[#1C1917] outline-none focus:border-[#1C1917]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#1C1917] py-3 text-sm font-medium text-[#FAF8F4] transition hover:bg-[#2E2925]"
            >
              Register Brochure Inquiry ({variant.shortLabel})
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
