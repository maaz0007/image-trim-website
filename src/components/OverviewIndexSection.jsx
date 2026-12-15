import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowUpRight } from 'lucide-react';

const TOOL_BENCHMARKS = [
  {
    name: 'Smart Image Compressor',
    to: '/compress-image',
    category: 'Compression',
    formats: 'JPG, PNG, WebP',
    metric: 'Up to 90%',
    barWidth: '94%',
    barType: 'emerald',
    feature: 'Exact target KB/MB limits (50KB, 100KB, 200KB, custom)',
  },
  {
    name: 'Compress Image to 50KB',
    to: '/compress-image-to-50kb',
    category: 'Compression',
    formats: 'JPG, WebP',
    metric: '~88% Less',
    barWidth: '86%',
    barType: 'lavender',
    feature: 'Portal, exam form & signature target size reduction',
  },
  {
    name: 'Compress Under 100KB',
    to: '/compress-image-under-100kb',
    category: 'Compression',
    formats: 'JPG, PNG, WebP',
    metric: '~82% Less',
    barWidth: '79%',
    barType: 'emerald',
    feature: 'Automated binary search for sub-100KB upload caps',
  },
  {
    name: 'PNG to JPG Converter',
    to: '/png-to-jpg-converter',
    category: 'Formats',
    formats: 'PNG → JPG',
    metric: '~76% Less',
    barWidth: '72%',
    barType: 'lavender',
    feature: 'Clean white background flattening & size reduction',
  },
  {
    name: 'Image to PDF & Suite',
    to: '/image-to-pdf',
    category: 'Formats',
    formats: 'JPG, PNG, PDF',
    metric: 'Up to 80%',
    barWidth: '67%',
    barType: 'emerald',
    feature: 'Images to PDF, target PDF compressor, merge & split',
  },
  {
    name: 'AI Background Remover',
    to: '/remove-background',
    category: 'AI & Print',
    formats: 'JPG, PNG, WebP',
    metric: 'Local AI',
    barWidth: '61%',
    barType: 'lavender',
    feature: 'On-device neural cutout to transparent PNG or white',
  },
  {
    name: 'Resize, Crop & Passport',
    to: '/resize-image',
    category: 'AI & Print',
    formats: 'JPG, PNG, WebP, AVIF',
    metric: '35×45mm',
    barWidth: '55%',
    barType: 'emerald',
    feature: 'Pixel lock, aspect-ratio crop & 300 DPI passport presets',
  },
  {
    name: 'JPG to WebP Converter',
    to: '/jpg-to-webp-converter',
    category: 'Formats',
    formats: 'JPG → WebP',
    metric: '~40% Less',
    barWidth: '49%',
    barType: 'lavender',
    feature: 'Next-gen web image compression for fast Core Web Vitals',
  },
  {
    name: 'Change Image DPI',
    to: '/change-image-dpi',
    category: 'AI & Print',
    formats: 'JPG, PNG',
    metric: '600 DPI',
    barWidth: '43%',
    barType: 'emerald',
    feature: 'Inspect DPI headers, embed 200/300/600 DPI & 4× upscale',
  },
  {
    name: 'Bulk Converter & Base64',
    to: '/bulk-image-converter',
    category: 'Formats',
    formats: 'ZIP / Data URI',
    metric: '50 Files',
    barWidth: '37%',
    barType: 'lavender',
    feature: 'Batch process up to 50 images or encode Base64 strings',
  },
];

export default function OverviewIndexSection() {
  const [filter, setFilter] = useState('All');

  const visibleRows =
    filter === 'All'
      ? TOOL_BENCHMARKS
      : TOOL_BENCHMARKS.filter((row) => row.category === filter);

  return (
    <section
      aria-labelledby="home-aeo-heading"
      className="relative w-full bg-[#131713] text-[#ffffff] overflow-hidden pt-12 sm:pt-20 pb-14 sm:pb-24 px-3 sm:px-6 lg:px-8"
    >
      {/* Vertical Neon Emerald & Lavender Spectrum Lines across bottom half */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] opacity-85"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(16,185,129,0.75) 0px, rgba(16,185,129,0.75) 2px, transparent 2px, transparent 7px), repeating-linear-gradient(90deg, rgba(193,144,255,0.45) 3px, rgba(193,144,255,0.45) 4px, transparent 4px, transparent 14px)',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 15%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 15%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Centered Header Lockup matching reference AI Visibility Index design */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="w-14 h-14 mx-auto mb-5 rounded-full border border-[rgba(255,255,255,0.25)] bg-[rgba(255,255,255,0.06)] flex items-center justify-center shadow-sm">
            <Sparkles className="w-6 h-6 text-[#ffffff]" />
          </div>

          <h2
            id="home-aeo-heading"
            className="font-primary text-2xl sm:text-4xl lg:text-[42px] font-semibold uppercase tracking-tight leading-[1.06] sm:leading-[1.04] text-[#ffffff] mb-3 sm:mb-4"
          >
            Compare All Tools
            <br />
            At a Glance
          </h2>

          <p className="text-xs sm:text-sm text-[#d1d2d5] leading-relaxed max-w-xl mx-auto mb-6">
            Pick what you need from the table below. Every tool runs right inside your browser so your photos are never uploaded anywhere and never get stamped with a watermark.
          </p>

          <Link
            to="/compress-image"
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-[100px] bg-[#c190ff] hover:bg-[#b178ff] active:bg-[#a160ff] text-[#181e15] text-xs sm:text-sm font-bold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#c190ff] outline-none"
          >
            <span>Try Image Compressor</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Floating White Benchmark & Specification Table Card */}
        <article className="max-w-5xl mx-auto rounded-[12px] bg-[#ffffff] text-[#181e15] shadow-2xl border border-[rgba(24,30,21,0.1)] p-4 sm:p-8 lg:p-10">
          {/* Card Top Header: Filter Controls + Engine Caption */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-6 pb-3.5 sm:pb-4 border-b border-[rgba(24,30,21,0.08)]">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter tool benchmarks">
              {['All', 'Compression', 'Formats', 'AI & Print'].map((tab) => {
                const isActive = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1 rounded-[100px] text-xs font-semibold transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#5b21b6] outline-none ${
                      isActive
                        ? 'bg-[#181e15] text-[#ffffff]'
                        : 'bg-[#f5f5f7] text-[#333333] hover:bg-[#e8e8ec]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] font-medium text-[#333333]">
              Runs directly in your browser · No server uploads
            </span>
          </div>

          {/* Semantic Specification Table with Tapered Horizontal Gradient Bars */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="text-[#181e15]">
                  <th scope="col" className="pb-4 pr-4 font-bold whitespace-nowrap">
                    Tool
                  </th>
                  <th scope="col" className="pb-4 pr-4 font-bold whitespace-nowrap">
                    Formats
                  </th>
                  <th scope="col" className="pb-4 pr-4 font-bold whitespace-nowrap">
                    Capability &amp; Impact
                  </th>
                  <th scope="col" className="pb-4 font-bold hidden md:table-cell w-1/3">
                    <span className="sr-only">Visual scale</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(24,30,21,0.06)]">
                {visibleRows.map((row) => (
                  <tr
                    key={row.to}
                    className="group hover:bg-[#f5f5f7]/70 transition-colors duration-150"
                  >
                    <td className="py-2.5 pr-3 sm:pr-4 font-semibold text-[#181e15] sm:whitespace-nowrap">
                      <Link
                        to={row.to}
                        title={row.feature}
                        className="hover:text-[#6d28d9] transition-colors inline-flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-[#5b21b6] rounded-[5px]"
                      >
                        <span>{row.name}</span>
                      </Link>
                    </td>

                    <td className="py-2.5 pr-3 sm:pr-4 text-[11px] sm:text-xs text-[#333333] sm:whitespace-nowrap">
                      {row.formats}
                    </td>

                    <td className="py-2.5 pr-2 sm:pr-4 font-bold text-[#181e15] whitespace-nowrap">
                      {row.metric}
                    </td>

                    <td className="py-2.5 hidden md:table-cell align-middle">
                      <div className="w-full h-2.5 flex items-center" title={row.feature}>
                        <div
                          className="h-1.5 rounded-full transition-all duration-300"
                          style={{
                            width: row.barWidth,
                            background:
                              row.barType === 'emerald'
                                ? 'linear-gradient(90deg, #10b981 0%, rgba(16,185,129,0.22) 100%)'
                                : 'linear-gradient(90deg, #c190ff 0%, rgba(193,144,255,0.25) 100%)',
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </section>
  );
}

