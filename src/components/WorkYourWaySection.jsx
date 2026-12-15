import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function WorkYourWaySection({ hideHeader = false }) {
  const stickyTopClasses = [
    'md:top-[5.5rem] z-10',
    'md:top-[6.75rem] z-20',
    'md:top-[8rem] z-30',
  ];

  const cards = [
    {
      id: 'how-to-remove-bg',
      eyebrow: 'STEP-BY-STEP · BACKGROUND REMOVER',
      title: 'Remove a background in 3 easy steps',
      steps: [
        {
          num: '01',
          title: 'Drop your photo',
          text: 'Pick any JPG, PNG, WebP, or AVIF picture from your phone or computer.',
        },
        {
          num: '02',
          title: 'Cut out the subject',
          text: 'Give it a few seconds while your browser separates the person or object from the background, with nothing uploaded.',
        },
        {
          num: '03',
          title: 'Pick a backdrop and save',
          text: 'Save a transparent PNG, swap in white, black, blur, or your own background photo, or tidy small edges with the brush.',
        },
      ],
      link: '/remove-background',
      ctaText: 'Remove Background Free',
      imageSrc: '/images/work-step-remove-bg.jpg',
      imageAlt: 'Before and after example showing background remover cutting out a portrait onto a transparent background',
    },
    {
      id: 'how-to-bulk-convert',
      eyebrow: 'STEP-BY-STEP · BULK IMAGE CONVERTER',
      title: 'Convert a whole folder at once',
      steps: [
        {
          num: '01',
          title: 'Add up to 50 images',
          text: 'Drop a mixed bunch of JPG, PNG, WebP, AVIF, BMP, or SVG photos into the uploader.',
        },
        {
          num: '02',
          title: 'Pick format and quality',
          text: 'Choose JPG, PNG, WebP, or BMP in the side panel and set one quality level for the whole batch.',
        },
        {
          num: '03',
          title: 'Download everything as a ZIP',
          text: 'Every photo converts locally in seconds and downloads neatly together in one ZIP file.',
        },
      ],
      link: '/bulk-image-converter',
      ctaText: 'Open Bulk Converter',
      imageSrc: '/images/work-step-bulk-convert.jpg',
      imageAlt: 'Visual guide showing several photos converted into JPG, PNG, and WebP inside one ZIP folder',
    },
    {
      id: 'how-to-compress-image',
      eyebrow: 'STEP-BY-STEP · SMART COMPRESSOR',
      title: 'Hit exact KB limits for forms',
      steps: [
        {
          num: '01',
          title: 'Upload and pick a target size',
          text: 'Drop your photo and tap 50KB, 100KB, 200KB, or type your own KB or MB limit.',
        },
        {
          num: '02',
          title: 'Check the preview side by side',
          text: 'Compare the original and smaller versions to make sure faces and text still look clear.',
        },
        {
          num: '03',
          title: 'Save your form-ready file',
          text: 'Download a clean JPG, WebP, or PNG ready for job portals, exam forms, and websites.',
        },
      ],
      link: '/compress-image',
      ctaText: 'Compress Image Free',
      imageSrc: '/images/work-step-compress-image.jpg',
      imageAlt: 'Before and after compression preview showing file size dropping from 2.4 MB to 48 KB',
    },
  ];

  return (
    <section
      aria-labelledby="work-your-way-heading"
      className="py-10 sm:py-20 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      {/* Section Header */}
      {!hideHeader && (
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-16">
          <h2
            id="work-your-way-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#181e15] dark:text-[#ffffff]"
          >
            Tailored Image <span className="text-[#6d28d9] dark:text-[#c190ff]">Workflows</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#333333] dark:text-[#d1d2d5]">
            Document PDF tools, mobile touch compression, and developer batch utilities, all running 100% inside your browser.
          </p>
        </div>
      )}

      {/* Scroll-Stacking Wide Showcase Cards */}
      <div className="space-y-6 md:space-y-12 pb-4 sm:pb-6">
        {cards.map((card, idx) => (
          <article
            key={card.id}
            className={`md:sticky ${stickyTopClasses[idx] || 'md:top-24 z-10'} bg-[#ffffff] dark:bg-[#111310] rounded-[16px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] shadow-xs p-4 sm:p-8 lg:p-10 transition-shadow duration-200`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              {/* Left Text & Steps Column */}
              <div className="lg:col-span-5 space-y-5 text-left">
                <div className="text-[11px] font-bold uppercase tracking-widest text-[#6d28d9] dark:text-[#c190ff]">
                  {card.eyebrow}
                </div>

                <h3 className="font-primary text-2xl sm:text-3xl lg:text-[32px] font-semibold tracking-tight leading-[1.14] text-[#181e15] dark:text-[#ffffff]">
                  {card.title}
                </h3>

                <ol className="space-y-3 pt-1">
                  {card.steps.map((step) => (
                    <li key={step.num} className="flex items-start gap-3">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#c190ff] text-[#181e15] text-[11px] font-extrabold shrink-0 mt-0.5">
                        {step.num}
                      </span>
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-[#181e15] dark:text-[#ffffff]">
                          {step.title}
                        </div>
                        <p className="text-xs text-[#333333] dark:text-[#d1d2d5] leading-relaxed mt-0.5">
                          {step.text}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="pt-2">
                  <Link
                    to={card.link}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-[100px] border border-[rgba(24,30,21,0.3)] dark:border-[rgba(255,255,255,0.3)] bg-transparent hover:bg-[#181e15] hover:text-[#ffffff] hover:border-[#181e15] dark:hover:bg-[#c190ff] dark:hover:text-[#181e15] dark:hover:border-[#c190ff] text-xs sm:text-sm font-semibold text-[#181e15] dark:text-[#ffffff] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none"
                  >
                    <span>{card.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Right Visual Card Frame */}
              <div className="lg:col-span-7">
                <div className="w-full rounded-[14px] overflow-hidden border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8fafc] dark:bg-[#0b0d0a] shadow-sm">
                  <img
                    src={card.imageSrc}
                    alt={card.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto max-h-[380px] object-cover block"
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
