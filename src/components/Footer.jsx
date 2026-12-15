import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import logoIcon from '../assets/logo.png';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';

export default function Footer() {
  const [showMoreSpecs, setShowMoreSpecs] = useState(false);

  return (
    <footer className="w-full border-t border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.12)] mt-12 sm:mt-20 pt-10 sm:pt-16 pb-8 sm:pb-12 transition-colors duration-200 bg-[#ffffff] dark:bg-[#000000]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Asymmetric Layout: Left CTA Hero + Right 4-Column Link Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-start">
          {/* Left Column (~40%): Bold Uppercase Headline, Subtitle, Lavender Pill CTA & Brand Info */}
          <div className="lg:col-span-5 space-y-5 sm:space-y-6">
            <div>
              <h2 className="text-2xl sm:text-[38px] font-semibold uppercase tracking-tight leading-[1.08] text-[#181e15] dark:text-[#ffffff]">
                Get started with
                <br />
                ImageTrim today
              </h2>
              <p className="mt-3 sm:mt-3.5 text-sm sm:text-[15px] text-[#333333] dark:text-[#d1d2d5] leading-relaxed max-w-sm">
                Free tools that run right in your browser. No signups, no watermarks, and nothing uploaded to any server.
              </p>
              <div className="mt-5 sm:mt-6">
                <Link
                  to="/compress-image"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[100px] bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-sm font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#000000]"
                >
                  <span>Start Compressing Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Brand Summary, Operational Status & Quick Legal Pills */}
            <div className="pt-6 border-t border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-3.5 max-w-sm">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] rounded-[5px]"
                >
                  <img
                    src={logoIcon}
                    alt="ImageTrim logo"
                    className="w-6 h-6 rounded-[5px] object-cover shadow-xs shrink-0"
                  />
                  <span className="text-base font-extrabold tracking-tight text-[#181e15] dark:text-[#ffffff]">
                    ImageTrim<span className="text-[#6d28d9] dark:text-[#c190ff]">_</span>
                  </span>
                </Link>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[100px] bg-[#f5f5f7] dark:bg-[#111310] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.14)] text-[11px] font-semibold text-[#181e15] dark:text-[#ffffff]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  <span>12 Free Tools Live</span>
                </div>
              </div>

              <p className="text-xs text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                ImageTrim is a free set of everyday photo and PDF tools built for creators, students, and developers. Edit sensitive documents or pictures on your own device without sending them online.
              </p>

              {/* Verified Quick Trust Links */}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-semibold text-[#6d28d9] dark:text-[#c190ff]">
                <Link to="/about" className="hover:underline rounded-[5px]">About</Link>
                <span aria-hidden="true" className="text-[#d1d2d5]">·</span>
                <Link to="/privacy-policy" className="hover:underline rounded-[5px]">Privacy Policy</Link>
                <span aria-hidden="true" className="text-[#d1d2d5]">·</span>
                <Link to="/terms" className="hover:underline rounded-[5px]">Terms</Link>
                <span aria-hidden="true" className="text-[#d1d2d5]">·</span>
                <Link to="/contact" className="hover:underline rounded-[5px]">Contact</Link>
              </div>
            </div>
          </div>

          {/* Right Columns (~60%): Clean 4-Column Link Directory */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
            {/* Directory Column 1: Compress & Size */}
            <div>
              <h3 className="text-[13px] font-semibold text-[#181e15] dark:text-[#ffffff] mb-4">
                Compress &amp; Size
              </h3>
              <ul className="space-y-2.5 text-[13px] text-[#333333] dark:text-[#d1d2d5]">
                <li>
                  <Link to="/" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Home Hub
                  </Link>
                </li>
                <li>
                  <Link to="/compress-image" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Compress Image Online
                  </Link>
                </li>
                <li>
                  <Link to="/compress-image-under-100kb" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Compress Under 100KB
                  </Link>
                </li>
                <li>
                  <Link to="/compress-image-to-50kb" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Compress Image to 50KB
                  </Link>
                </li>
                <li>
                  <Link to="/compress-image-to-20kb" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Compress Image to 20KB
                  </Link>
                </li>
                <li>
                  <Link to="/hindi/photo-ka-size-kam-kare" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Photo Size Kam Kare (Hindi)
                  </Link>
                </li>
                <li>
                  <Link to="/resize-image" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Resize Image Pixels
                  </Link>
                </li>
                <li>
                  <Link to="/crop-image" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Crop Image Online
                  </Link>
                </li>
                <li>
                  <Link to="/passport-size-photo-maker" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Passport Size Photo Maker
                  </Link>
                </li>
                <li>
                  <Link to="/passport-photo-4x6-print-sheet" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Passport 4×6 Print Sheet
                  </Link>
                </li>
                <li>
                  <Link to="/ssc-photo-and-signature-resize" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    SSC Photo &amp; Signature Resize
                  </Link>
                </li>
                <li>
                  <Link to="/upsc-photo-resize" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    UPSC Photo Resize
                  </Link>
                </li>
                <li>
                  <Link to="/pan-card-photo-signature-resize" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    PAN Card Photo &amp; Sign
                  </Link>
                </li>
              </ul>
            </div>

            {/* Directory Column 2: Converters & PDF */}
            <div>
              <h3 className="text-[13px] font-semibold text-[#181e15] dark:text-[#ffffff] mb-4">
                Converters &amp; PDF
              </h3>
              <ul className="space-y-2.5 text-[13px] text-[#333333] dark:text-[#d1d2d5]">
                <li>
                  <Link to="/image-converter" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Free Image Converter
                  </Link>
                </li>
                <li>
                  <Link to="/jpg-to-webp-converter" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    JPG to WebP Converter
                  </Link>
                </li>
                <li>
                  <Link to="/png-to-jpg-converter" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    PNG to JPG Converter
                  </Link>
                </li>
                <li>
                  <Link to="/image-to-pdf" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Image to PDF &amp; Compress PDF
                  </Link>
                </li>
                <li>
                  <Link to="/bulk-image-converter" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Bulk Image Converter (ZIP)
                  </Link>
                </li>
                <li>
                  <Link to="/image-to-base64" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Image to Base64 Encoder
                  </Link>
                </li>
              </ul>
            </div>

            {/* Directory Column 3: AI & Studio */}
            <div>
              <h3 className="text-[13px] font-semibold text-[#181e15] dark:text-[#ffffff] mb-4">
                AI &amp; Studio
              </h3>
              <ul className="space-y-2.5 text-[13px] text-[#333333] dark:text-[#d1d2d5]">
                <li>
                  <Link to="/remove-background" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px] inline-flex items-center gap-1.5">
                    <span>Remove Background Free</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-[100px] bg-[#c190ff] text-[#181e15]">AI</span>
                  </Link>
                </li>
                <li>
                  <Link to="/change-image-dpi" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Change Image DPI (300 DPI)
                  </Link>
                </li>
                <li>
                  <Link to="/watermark-image" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Watermark Image Studio
                  </Link>
                </li>
                <li>
                  <Link to="/rotate-image" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Rotate &amp; Flip Image
                  </Link>
                </li>
                <li>
                  <Link to="/work-your-way" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                    Tailored Workflows
                  </Link>
                </li>
              </ul>
            </div>

            {/* Directory Column 4: Two Stacked Sections (Company & Legal + Standards) */}
            <div className="space-y-8">
              <div>
                <h3 className="text-[13px] font-semibold text-[#181e15] dark:text-[#ffffff] mb-4">
                  Company &amp; Trust
                </h3>
                <ul className="space-y-2.5 text-[13px] text-[#333333] dark:text-[#d1d2d5]">
                  <li>
                    <Link to="/about" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                      About ImageTrim
                    </Link>
                  </li>
                  <li>
                    <Link to="/privacy-policy" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                      Terms of Use
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors duration-100 rounded-[5px]">
                      Contact Support
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[13px] font-semibold text-[#181e15] dark:text-[#ffffff] mb-4">
                  Standards
                </h3>
                <ul className="space-y-2.5 text-[13px] text-[#333333] dark:text-[#d1d2d5]">
                  <li>JPG, PNG, WebP, AVIF, HEIC, PDF</li>
                  <li>100% Local Processing</li>
                  <li>JFIF &amp; PNG pHYs 300 DPI</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Expandable Format & Spec Quick Reference with Show More Toggle */}
        <div className="mt-12 pt-6 border-t border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#333333] dark:text-[#d1d2d5]">
              Supported Standards &amp; Quick Specifications
            </span>
            <button
              type="button"
              aria-expanded={showMoreSpecs}
              onClick={() => setShowMoreSpecs((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[100px] border border-[rgba(24,30,21,0.2)] dark:border-[rgba(255,255,255,0.22)] text-xs font-semibold text-[#181e15] dark:text-[#ffffff] hover:border-[#181e15] dark:hover:border-[#c190ff] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none"
            >
              <span>{showMoreSpecs ? 'Show less' : 'Show more specs'}</span>
              {showMoreSpecs ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {showMoreSpecs && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-[10px] bg-[#f5f5f7] dark:bg-[#111310] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.12)] text-xs">
              <div>
                <div className="font-bold text-[#181e15] dark:text-[#ffffff] mb-1">Portal Target Presets</div>
                <p className="text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                  Under 50KB (413×531px), Under 100KB, Under 200KB, Under 500KB, and custom KB/MB compression.
                </p>
              </div>
              <div>
                <div className="font-bold text-[#181e15] dark:text-[#ffffff] mb-1">Print &amp; Passport Headers</div>
                <p className="text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                  Genuine JFIF &amp; PNG pHYs 200 / 300 / 600 DPI metadata plus 35×45mm and 2×2 inch passport presets.
                </p>
              </div>
              <div>
                <div className="font-bold text-[#181e15] dark:text-[#ffffff] mb-1">PDF &amp; Batch Capabilities</div>
                <p className="text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                  Images to A4/A3/Letter PDF, adaptive PDF target compression, merge/split, and 50-file bulk ZIP export.
                </p>
              </div>
              <div>
                <div className="font-bold text-[#181e15] dark:text-[#ffffff] mb-1">Privacy &amp; Speed</div>
                <p className="text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                  Everything runs directly inside your browser using built-in Canvas, WebAssembly, pdf-lib, and PDF.js. Free for personal and commercial work with zero tracking or file storage.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Bar: Copyright & Privacy Confirmation */}
        <div className="mt-8 pt-6 border-t border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 text-center sm:text-left text-xs text-[#333333] dark:text-[#d1d2d5]">
          <p>© {new Date().getFullYear()} ImageTrim. Built to keep your edits fast, simple, and private.</p>
          <p>Your files stay on your own device from start to finish.</p>
        </div>
      </div>
    </footer>
  );
}
