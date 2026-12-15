import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Check, Clock, X } from 'lucide-react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { getRecentTools, clearRecentTools } from '../utils/storageUtils';
import FeaturesSection from '../components/FeaturesSection';
import WorkYourWaySection from '../components/WorkYourWaySection';
import ScaleShowcaseSection from '../components/ScaleShowcaseSection';
import OverviewIndexSection from '../components/OverviewIndexSection';
import FaqSection, { DEFAULT_FAQS } from '../components/FaqSection';

const HERO_TOOL_OPTIONS = [
  { path: '/compress-image', label: 'Smart Image Compressor (KB / MB)' },
  { path: '/compress-image-under-100kb', label: 'Compress Image Under 100KB' },
  { path: '/compress-image-to-50kb', label: 'Compress Image to 50KB' },
  { path: '/compress-image-to-20kb', label: 'Compress Image to 20KB (Signatures)' },
  { path: '/ssc-photo-and-signature-resize', label: 'SSC Photo & Signature Resize' },
  { path: '/upsc-photo-resize', label: 'UPSC Photo & Signature Resize' },
  { path: '/pan-card-photo-signature-resize', label: 'PAN Card Photo & Signature Resize' },
  { path: '/passport-photo-4x6-print-sheet', label: '4×6 Passport Photo Print Sheet' },
  { path: '/hindi/photo-ka-size-kam-kare', label: 'Photo Ka Size Kam Kare (Hindi)' },
  { path: '/remove-background', label: 'Remove Background' },
  { path: '/resize-image', label: 'Resize Image' },
  { path: '/crop-image', label: 'Crop Image' },
  { path: '/passport-size-photo-maker', label: 'Passport Photo Maker' },
  { path: '/image-converter', label: 'Image Converter (JPG, PNG, WebP)' },
  { path: '/jpg-to-webp-converter', label: 'JPG to WebP Converter' },
  { path: '/png-to-jpg-converter', label: 'PNG to JPG Converter' },
  { path: '/change-image-dpi', label: 'Change Image DPI (200 / 300 / 600)' },
  { path: '/image-to-pdf', label: 'Image to PDF & PDF Tools' },
  { path: '/watermark-image', label: 'Watermark Image' },
  { path: '/rotate-image', label: 'Rotate & Flip Image' },
  { path: '/image-to-base64', label: 'Image to Base64' },
  { path: '/bulk-image-converter', label: 'Bulk Image Converter (ZIP)' },
];

export default function HomePage() {
  const homeSeo = PAGE_SEO.home;
  const navigate = useNavigate();
  const [selectedToolPath, setSelectedToolPath] = useState('/compress-image');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [recentTools, setRecentTools] = useState(() => getRecentTools());
  const dropdownRef = useRef(null);

  const selectedTool =
    HERO_TOOL_OPTIONS.find((item) => item.path === selectedToolPath) || HERO_TOOL_OPTIONS[0];

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleQuickLaunch = (e) => {
    e.preventDefault();
    setDropdownOpen(false);
    navigate(selectedToolPath);
  };

  return (
    <div>
      <SEO
        title={homeSeo.title}
        description={homeSeo.description}
        keywords={homeSeo.keywords}
        canonical={homeSeo.canonical}
        isHome={true}
        faqList={DEFAULT_FAQS}
      />

      {/* Hero Section with Semrush-inspired icy mint gradient wash & centered capsule bar */}
      <section className="w-full bg-gradient-to-b from-[#e6f0ee] via-[#edf4f2] to-[#f5f5f7] dark:from-[#090d0c] dark:via-[#050706] dark:to-[#000000] pt-8 sm:pt-10 pb-8 sm:pb-12 px-3 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-primary text-3xl sm:text-5xl lg:text-[56px] font-semibold tracking-[-0.025em] leading-[1.1] sm:leading-[1.08] mb-3.5 sm:mb-5 text-[#181e15] dark:text-[#ffffff]">
            {homeSeo.h1Prefix}
            <span className="block sm:inline sm:ml-2.5 text-[#181e15] dark:text-[#c190ff]">
              {homeSeo.h1Accent}
            </span>
          </h1>

          <p className="text-xs sm:text-base text-[#333333] dark:text-[#d1d2d5] max-w-xl mx-auto mb-6 sm:mb-8 font-medium leading-relaxed px-1">
            {homeSeo.heroSubtitle}
          </p>

          {/* Centered Pill Capsule Launcher matching attached hero layout */}
          <form
            onSubmit={handleQuickLaunch}
            className="mx-auto max-w-xl p-1.5 rounded-[24px] sm:rounded-[100px] bg-[rgba(24,30,21,0.06)] dark:bg-white/10 border border-[rgba(24,30,21,0.08)] dark:border-white/15 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-xs"
          >
            <div ref={dropdownRef} className="relative flex-1">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                aria-controls="hero-tool-listbox"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="w-full flex items-center justify-between gap-3 bg-[#ffffff] dark:bg-[#111310] rounded-[100px] border border-[rgba(24,30,21,0.12)] dark:border-white/15 px-4 sm:px-5 py-2.5 sm:py-3 text-left text-xs sm:text-sm font-medium text-[#181e15] dark:text-[#ffffff] hover:border-[rgba(24,30,21,0.28)] dark:hover:border-[#c190ff]/60 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none cursor-pointer"
              >
                <span className="truncate">{selectedTool.label}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#333333] dark:text-[#d1d2d5] shrink-0 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''
                    }`}
                />
              </button>

              {dropdownOpen && (
                <ul
                  id="hero-tool-listbox"
                  role="listbox"
                  aria-label="Choose an ImageTrim tool"
                  className="absolute left-0 right-0 top-full mt-2 z-50 max-h-60 sm:max-h-72 overflow-y-auto rounded-[10px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#ffffff] dark:bg-[#111310] p-1.5 shadow-xl text-left"
                >
                  {HERO_TOOL_OPTIONS.map((option) => {
                    const isSelected = option.path === selectedToolPath;
                    return (
                      <li key={option.path} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedToolPath(option.path);
                            setDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[5px] text-xs sm:text-sm font-medium transition-colors duration-100 text-left ${isSelected
                            ? 'bg-[#c190ff] text-[#181e15] font-bold'
                            : 'text-[#181e15] dark:text-[#ffffff] hover:bg-[#f5f5f7] dark:hover:bg-[#181c16]'
                            }`}
                        >
                          <span className="truncate">{option.label}</span>
                          {isSelected && <Check className="w-4 h-4 shrink-0 text-[#181e15]" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <button
              type="submit"
              className="px-7 py-3 rounded-[100px] bg-[#c190ff] hover:bg-[#b178ff] active:bg-[#a160ff] text-[#181e15] text-sm font-bold transition-colors duration-200 shrink-0 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
            >
              Open Tool
            </button>
          </form>

          {/* Subtle Recently Used Tools Quick-Access Bar */}
          {recentTools.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#333333] dark:text-[#d1d2d5]">
                <Clock className="w-3 h-3 text-[#6d28d9] dark:text-[#c190ff]" /> Recently used:
              </span>
              {recentTools.map((rt) => (
                <Link
                  key={rt.path}
                  to={rt.path}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[100px] bg-[#ffffff] dark:bg-[#111310] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] text-[11px] font-semibold text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-colors"
                >
                  <span>{rt.label}</span>
                </Link>
              ))}
              <button
                type="button"
                aria-label="Clear recently used tools"
                onClick={() => {
                  clearRecentTools();
                  setRecentTools([]);
                }}
                className="p-1 rounded-full text-[#333333] dark:text-[#d1d2d5] hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Central Hub: All Tool Cards & Topic Cluster Links */}
      <FeaturesSection />

      {/* Dark Scale & Privacy Showcase */}
      <ScaleShowcaseSection />

      {/* Work Your Way Showcase */}
      <WorkYourWaySection />

      {/* Direct AEO Overview & Specification Table */}
      <OverviewIndexSection />

      {/* FAQ Section */}
      <FaqSection />
    </div>
  );
}
