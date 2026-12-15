import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, ChevronDown, ChevronUp } from 'lucide-react';

export const DEFAULT_FAQS = [
  {
    q: 'Are my photos and PDFs ever uploaded to a server?',
    a: 'No. Everything happens right inside your browser on your own computer or phone, so your personal photos, ID cards, and documents never leave your device.',
    ctaLabel: 'Try it now',
    ctaLink: '/compress-image',
  },
  {
    q: 'Is ImageTrim really free with no signup or watermarks?',
    a: 'Yes. You do not need an account, there are no daily limits, and we never stamp a watermark on anything you download.',
    ctaLabel: 'See Image Converter',
    ctaLink: '/image-converter',
  },
  {
    q: 'Can I shrink a photo to fit a strict 50KB or 100KB form limit?',
    a: 'Yes. Just pick the 50KB or 100KB preset, or type in any custom KB number, and the compressor will dial in quality and sizing to get your file under the limit.',
    ctaLabel: 'Compress Under 100KB',
    ctaLink: '/compress-image-under-100kb',
  },
  {
    q: 'Which file formats can I open and save?',
    a: 'You can open JPG, PNG, WebP, GIF, BMP, TIFF, SVG, AVIF, HEIC, and PDF files, and save them as JPG, PNG, WebP, AVIF, SVG, PDF, Base64 text, or a bulk ZIP archive.',
    ctaLabel: 'Open Converter',
    ctaLink: '/image-converter',
  },
  {
    q: 'How does background removal work without sending photos to the cloud?',
    a: 'The first time you use it, your browser downloads the cutout model locally and handles the whole background removal right on your own device.',
    ctaLabel: 'Remove Background',
    ctaLink: '/remove-background',
  },
  {
    q: 'Can I change DPI to 300 or make a 35×45mm passport photo?',
    a: 'Yes. The DPI tool writes genuine 200, 300, or 600 DPI tags into JPG and PNG files, and the Passport Maker sizes photos to exact 35×45mm or 2×2 inch dimensions.',
    ctaLabel: 'Make Passport Photo',
    ctaLink: '/passport-size-photo-maker',
  },
  {
    q: 'How many photos can I convert together in Bulk Mode?',
    a: 'You can drop up to 50 photos at a time in the Bulk Converter, process them together in your browser, and download everything in one ZIP file.',
    ctaLabel: 'Open Bulk Converter',
    ctaLink: '/bulk-image-converter',
  },
  {
    q: 'Does ImageTrim work on phones?',
    a: 'Yes. Every tool adjusts cleanly to phone and tablet screens in Safari and Chrome, and even keeps working if your connection drops after the page loads.',
    ctaLabel: 'See Workflows',
    ctaLink: '/work-your-way',
  },
];

const INITIAL_VISIBLE_COUNT = 4;

export default function FaqSection({ customFaqs }) {
  const [openIndex, setOpenIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const faqs = customFaqs || DEFAULT_FAQS;
  const hasMore = faqs.length > INITIAL_VISIBLE_COUNT;
  const visibleFaqs = showAll || !hasMore ? faqs : faqs.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <section
      aria-labelledby="faq-section-heading"
      className="py-10 sm:py-20 max-w-4xl mx-auto px-3 sm:px-6 lg:px-8"
    >
      <div className="mb-7 sm:mb-10">
        <span className="text-[11px] font-bold uppercase tracking-widest text-[#6d28d9] dark:text-[#c190ff] block mb-2">
          Good to know
        </span>
        <h2
          id="faq-section-heading"
          className="font-primary text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff]"
        >
          Frequently Asked Questions
        </h2>
        <p className="mt-2 text-sm text-[#333333] dark:text-[#d1d2d5]">
          Quick, honest answers about how your files, formats, and privacy are handled.
        </p>
      </div>

      {/* Minimalist Editorial Line-Divided Accordion matching attached reference */}
      <div className="border-t border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.16)]">
        {visibleFaqs.map((faq, index) => {
          const isOpen = openIndex === index;
          const faqId = `faq-ans-${index}`;
          return (
            <div
              key={faq.q}
              className="border-b border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.16)] transition-colors duration-200"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={faqId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className={`w-full py-4 sm:py-6 text-left flex items-center justify-between gap-4 sm:gap-6 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] rounded-[5px] outline-none ${
                  isOpen
                    ? 'text-[#181e15] dark:text-[#ffffff]'
                    : 'text-[#9ca3af] dark:text-[#737882] hover:text-[#181e15] dark:hover:text-[#ffffff]'
                }`}
              >
                <span className="font-primary text-base sm:text-2xl font-semibold tracking-tight leading-snug">
                  {faq.q}
                </span>
                <span className="shrink-0 text-current">
                  {isOpen ? (
                    <Minus className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Plus className="w-5 h-5" aria-hidden="true" />
                  )}
                </span>
              </button>

              {isOpen && (
                <div id={faqId} className="pb-5 sm:pb-7 pr-2 sm:pr-8 space-y-4 sm:space-y-5">
                  <p className="text-xs sm:text-base text-[#333333] dark:text-[#d1d2d5] leading-relaxed max-w-2xl">
                    {faq.a}
                  </p>
                  <div>
                    <Link
                      to={faq.ctaLink || '/compress-image'}
                      className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-[100px] bg-[#181e15] hover:bg-[#333333] dark:bg-[#c190ff] dark:hover:bg-[#b178ff] text-[#ffffff] dark:text-[#181e15] text-xs sm:text-sm font-bold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                    >
                      {faq.ctaLabel || 'Try for free'}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Show More / Show Less Button */}
      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[100px] border border-[rgba(24,30,21,0.28)] dark:border-[rgba(255,255,255,0.28)] bg-transparent hover:bg-[#181e15] hover:text-[#ffffff] hover:border-[#181e15] dark:hover:bg-[#c190ff] dark:hover:text-[#181e15] dark:hover:border-[#c190ff] text-xs sm:text-sm font-semibold text-[#181e15] dark:text-[#ffffff] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none"
          >
            <span>
              {showAll
                ? 'Show less'
                : `Show more questions (+${faqs.length - INITIAL_VISIBLE_COUNT})`}
            </span>
            {showAll ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      )}
    </section>
  );
}
