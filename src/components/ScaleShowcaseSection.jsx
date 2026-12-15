import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, Scissors, Printer, ArrowRight } from 'lucide-react';

const PILLARS = [
  {
    id: 'compress',
    label: 'COMPRESS',
    icon: Archive,
    headline: 'Shrink photos up to 90%',
    subcopy:
      'Hit tight upload caps like 50KB or 100KB for application forms, emails, and websites right in your browser.',
    link: '/compress-image',
    cta: 'Compress Image Free',
  },
  {
    id: 'remove-bg',
    label: 'CUTOUT',
    icon: Scissors,
    headline: 'Clean background cutouts',
    subcopy:
      'Remove busy backdrops into a transparent PNG or a plain white background directly on your device.',
    link: '/remove-background',
    cta: 'Remove Background Free',
  },
  {
    id: 'dpi',
    label: '300 DPI',
    icon: Printer,
    headline: 'Ready for sharp printing',
    subcopy:
      'Write 200, 300, or 600 DPI print tags into your photos and upscale low-res shots without leaving your browser.',
    link: '/change-image-dpi',
    cta: 'Change Image DPI',
  },
];

export default function ScaleShowcaseSection() {
  const [activeId, setActiveId] = useState('compress');
  const activeItem = PILLARS.find((item) => item.id === activeId) || PILLARS[0];

  return (
    <section
      aria-labelledby="scale-showcase-heading"
      className="relative w-full bg-[#000000] text-[#ffffff] overflow-hidden my-6 sm:my-10 py-10 sm:py-20 border-y border-[rgba(255,255,255,0.12)]"
    >
      {/* Subtle vertical lavender & teal aurora bars matching reference backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(193,144,255,0.18) 0px, rgba(193,144,255,0.18) 2px, transparent 2px, transparent 18px), radial-gradient(circle at 78% 75%, rgba(16,185,129,0.28), transparent 48%), radial-gradient(circle at 60% 25%, rgba(193,144,255,0.22), transparent 50%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Headline, Description & Outlined Pill CTA */}
        <div className="lg:col-span-5 space-y-4 sm:space-y-6">
          <h2
            id="scale-showcase-heading"
            className="font-primary text-2xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight leading-[1.1] sm:leading-[1.08] text-[#ffffff]"
          >
            Bigger batches.
            <br />
            Nothing ever uploaded.
          </h2>

          <p className="text-sm sm:text-base text-[#d1d2d5] leading-relaxed max-w-md">
            Compress photos, crop frames, erase backgrounds, or convert dozens of files into a ZIP right on your own computer or phone, with no signups and no watermarks.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <Link
              to="/bulk-image-converter"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-[100px] border border-[rgba(255,255,255,0.45)] text-sm font-semibold text-[#ffffff] hover:bg-[#c190ff] hover:border-[#c190ff] hover:text-[#181e15] transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#c190ff] outline-none"
            >
              <span>Open Bulk Converter</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right Column: Framed Interactive Showcase Card + Visual Image */}
        <div className="lg:col-span-7">
          <div className="relative rounded-[10px] border border-[rgba(255,255,255,0.2)] bg-[#0c0f0d]/95 p-4 sm:p-7 shadow-2xl overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6 items-center relative z-10">
              {/* Vertical 3-Tile Feature Switcher */}
              <div
                role="tablist"
                aria-label="ImageTrim Core Capabilities"
                className="sm:col-span-3 grid grid-cols-3 sm:flex sm:flex-col gap-2 sm:gap-2.5"
              >
                {PILLARS.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === activeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveId(item.id)}
                      className={`flex flex-col items-center justify-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-[10px] border transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#c190ff] outline-none ${
                        isActive
                          ? 'border-[rgba(255,255,255,0.75)] bg-[rgba(255,255,255,0.1)] text-[#ffffff]'
                          : 'border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.03)] text-[#d1d2d5] hover:border-[rgba(255,255,255,0.35)]'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-[100px] flex items-center justify-center ${
                          isActive
                            ? 'bg-[#c190ff] text-[#181e15]'
                            : 'bg-[rgba(255,255,255,0.08)] text-[#d1d2d5]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-[10px] font-bold tracking-wider uppercase">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Feature Headline + Image Preview */}
              <div className="sm:col-span-9 space-y-4">
                <div>
                  <h3 className="font-primary text-2xl sm:text-3xl font-semibold tracking-tight text-[#ffffff] leading-tight">
                    {activeItem.headline}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#d1d2d5] leading-relaxed">
                    {activeItem.subcopy}
                  </p>
                </div>

                {/* Custom ImageTrim Workspace Illustration */}
                <div className="rounded-[10px] overflow-hidden border border-[rgba(255,255,255,0.14)] bg-[#000000]">
                  <img
                    src="/images/imagetrim-scale-showcase.jpg"
                    alt="ImageTrim browser editor showing visual image crop frame, 90 percent file size compression badge, and transparent background cutout tool"
                    loading="lazy"
                    decoding="async"
                    className="w-full aspect-video object-cover block"
                  />
                </div>

                <div className="pt-1">
                  <Link
                    to={activeItem.link}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 sm:py-2 rounded-[100px] bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-xs font-bold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#c190ff]"
                  >
                    <span>{activeItem.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom vertical glowing spectrum bars inside card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14 opacity-40"
              style={{
                background:
                  'linear-gradient(to top, rgba(16,185,129,0.28), transparent), repeating-linear-gradient(90deg, rgba(193,144,255,0.35) 0px, rgba(193,144,255,0.35) 2px, transparent 2px, transparent 10px)',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

