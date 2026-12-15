import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import logoIcon from '../assets/logo.png';
import {
  Sun, Moon, Menu, X, RefreshCw, Archive, Maximize2,
  FileText, Shield, RotateCw, Code2, Layers, Home, Scissors, Printer, ChevronDown,
  ArrowRight, Upload, Sparkles
} from 'lucide-react';

export default function Navbar() {
  const { toggleTheme, isDark } = useTheme();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const dropdownRef = useRef(null);

  const popularLinks = [
    { name: 'DPI', path: '/change-image-dpi', icon: Printer, badge: 'New' },
    { name: 'Remove BG', path: '/remove-background', icon: Scissors },
    { name: 'Convert', path: '/image-converter', icon: RefreshCw },
    { name: 'Compress', path: '/compress-image', icon: Archive },
  ];

  const moreLinks = [
    { name: 'Resize & Crop', path: '/resize-image', icon: Maximize2, desc: 'Change size, crop & social ratios' },
    { name: 'PDF Suite', path: '/image-to-pdf', icon: FileText, desc: 'Images to PDF, shrink, merge & split' },
    { name: 'Watermark', path: '/watermark-image', icon: Shield, desc: 'Text, logo & tiled stamps' },
    { name: 'Rotate & Flip', path: '/rotate-image', icon: RotateCw, desc: 'Turn, straighten & mirror photos' },
    { name: 'Base64 Tool', path: '/image-to-base64', icon: Code2, desc: 'Copy or decode Base64 strings' },
    { name: 'Bulk Convert', path: '/bulk-image-converter', icon: Layers, desc: 'Convert up to 50 photos to ZIP' },
    { name: 'SSC Photo & Sign', path: '/ssc-photo-and-signature-resize', icon: Maximize2, desc: '3.5x4.5cm photo & 4x2cm signature' },
    { name: 'UPSC Photo', path: '/upsc-photo-resize', icon: Maximize2, desc: '350x350 to 1000x1000 square preset' },
    { name: 'PAN Card Photo', path: '/pan-card-photo-signature-resize', icon: Printer, desc: 'NSDL & UTIITSL 200/300 DPI resize' },
    { name: '4×6 Print Sheet', path: '/passport-photo-4x6-print-sheet', icon: Layers, desc: 'Arrange 4, 6, or 8 copies at 300 DPI' },
    { name: '20KB Compress', path: '/compress-image-to-20kb', icon: Archive, desc: 'Strict 10-20KB form signature limit' },
    { name: 'Hindi Tool', path: '/hindi/photo-ka-size-kam-kare', icon: Archive, desc: 'Photo ka size kam kare (Hindi)' },
  ];

  const megaMenuColumns = [
    {
      title: 'Compress & Size',
      links: [
        { name: 'Compress Image Online', path: '/compress-image' },
        { name: 'Compress Under 100KB', path: '/compress-image-under-100kb' },
        { name: 'Compress Image to 50KB', path: '/compress-image-to-50kb' },
        { name: 'Compress Image to 20KB', path: '/compress-image-to-20kb' },
        { name: 'Photo Size Kam Kare (Hindi)', path: '/hindi/photo-ka-size-kam-kare' },
        { name: 'Resize Image Pixels', path: '/resize-image' },
        { name: 'Visual Crop Tool', path: '/crop-image' },
      ],
    },
    {
      title: 'Exam & Print',
      links: [
        { name: 'Change Image DPI (300 DPI)', path: '/change-image-dpi' },
        { name: 'Passport Size Photo Maker', path: '/passport-size-photo-maker' },
        { name: '4×6 Passport Print Sheet', path: '/passport-photo-4x6-print-sheet' },
        { name: 'SSC Photo & Signature Resize', path: '/ssc-photo-and-signature-resize' },
        { name: 'UPSC Photo & Sign Resize', path: '/upsc-photo-resize' },
        { name: 'PAN Card Photo & Signature', path: '/pan-card-photo-signature-resize' },
      ],
    },
    {
      title: 'Convert & AI',
      links: [
        { name: 'Free Image Converter', path: '/image-converter' },
        { name: 'JPG to WebP Converter', path: '/jpg-to-webp-converter' },
        { name: 'PNG to JPG Converter', path: '/png-to-jpg-converter' },
        { name: 'Bulk Image Converter (ZIP)', path: '/bulk-image-converter' },
        { name: 'Remove Background AI', path: '/remove-background' },
        { name: 'Image to Base64 Tool', path: '/image-to-base64' },
      ],
    },
    {
      title: 'PDF & Studio',
      links: [
        { name: 'Image to PDF Suite', path: '/image-to-pdf' },
        { name: 'Compress, Merge & Split PDF', path: '/image-to-pdf' },
        { name: 'Watermark Image Studio', path: '/watermark-image' },
        { name: 'Rotate, Straighten & Flip', path: '/rotate-image' },
        { name: 'Tailored Workflows', path: '/work-your-way' },
      ],
      ctaLink: { name: 'See all tools', path: '/' },
    },
  ];

  const allNavLinks = [...popularLinks, ...moreLinks];

  const isPathActive = (linkPath) => {
    if (location.pathname === linkPath) return true;
    if (linkPath === '/compress-image' && ['/compress-image-under-100kb', '/compress-image-to-50kb', '/compress-image-to-20kb', '/hindi/photo-ka-size-kam-kare'].includes(location.pathname)) return true;
    if (linkPath === '/resize-image' && ['/crop-image', '/passport-size-photo-maker', '/ssc-photo-and-signature-resize', '/upsc-photo-resize', '/pan-card-photo-signature-resize'].includes(location.pathname)) return true;
    if (linkPath === '/image-converter' && ['/jpg-to-webp-converter', '/png-to-jpg-converter'].includes(location.pathname)) return true;
    return false;
  };

  const isMoreActive = moreLinks.some((link) => isPathActive(link.path));

  useEffect(() => {
    setMoreOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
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

  return (
    <header className="sticky top-0 z-50 w-full transition-colors duration-200">
      {/* Top Lavender Announcement Strip */}
      <div className="w-full bg-[#c190ff] text-[#181e15] py-1 sm:py-1.5 px-3 sm:px-4 text-center text-[10px] sm:text-xs font-medium tracking-wide truncate">
        <span className="font-bold uppercase tracking-wider mr-1.5 sm:mr-2">
          100% Private<span className="hidden sm:inline"> Browser Tools</span>
        </span>
        <span className="sm:hidden opacity-90">Free image &amp; PDF tools · No watermarks</span>
        <span className="hidden sm:inline opacity-90">Free image &amp; PDF tools right in your browser, with no signup and no watermarks</span>
      </div>

      {/* Main Navigation Bar + Full-Width Mega Menu Container */}
      <div ref={dropdownRef} className="w-full relative backdrop-blur-md bg-[#e6f0ee]/95 dark:bg-[#090d0c]/95 border-b border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.12)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 sm:gap-2.5 group focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] rounded-[10px] shrink-0"
          >
            <img
              src={logoIcon}
              alt="ImageTrim logo"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-[6px] object-cover shadow-xs transition-transform duration-200 group-hover:scale-105 shrink-0"
            />
            <div className="leading-none">
              <span className="font-primary text-base sm:text-lg font-extrabold tracking-tight text-[#181e15] dark:text-[#ffffff] block">
                IMAGETRIM
              </span>
              <span className="text-[9px] sm:text-[10px] font-medium text-[#333333] dark:text-[#d1d2d5] tracking-tight block">
                Browser Image Studio
              </span>
            </div>
          </Link>

          {/* Desktop Navigation: 4 Popular Links + 1 Dropdown Button */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
            {popularLinks.map((link) => {
              const isActive = isPathActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors duration-200 py-1 border-b-2 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] rounded-[5px] ${isActive
                    ? 'border-[#181e15] dark:border-[#c190ff] text-[#181e15] dark:text-[#c190ff] font-bold'
                    : 'border-transparent text-[#181e15] hover:text-[#6d28d9] dark:text-[#d1d2d5] dark:hover:text-[#ffffff]'
                    }`}
                >
                  <span>{link.name}</span>
                  {link.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-[100px] bg-[#c190ff] text-[#181e15]">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            {/* Dropdown Button for Mega Menu */}
            <div>
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="true"
                aria-controls="navbar-more-tools-menu"
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`flex items-center gap-1 text-sm font-medium transition-colors duration-200 py-1 border-b-2 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] rounded-[5px] outline-none ${isMoreActive || moreOpen
                  ? 'border-[#181e15] dark:border-[#c190ff] text-[#181e15] dark:text-[#c190ff] font-bold'
                  : 'border-transparent text-[#181e15] hover:text-[#6d28d9] dark:text-[#d1d2d5] dark:hover:text-[#ffffff]'
                  }`}
              >
                <span>More Tools</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          </nav>

          {/* Header Right Pill Actions (Outlined Pill + Solid Dark Pill matching reference) */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark/Light Mode"
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-[100px] text-xs font-semibold transition-all duration-200 border border-[rgba(24,30,21,0.28)] dark:border-[rgba(255,255,255,0.28)] bg-transparent hover:bg-[#ffffff]/70 dark:hover:bg-[rgba(255,255,255,0.1)] text-[#181e15] dark:text-[#ffffff] focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#c190ff]" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#181e15]" />
                  <span>Dark</span>
                </>
              )}
            </button>

            <Link
              to="/compress-image"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-[100px] bg-[#181e15] hover:bg-[#333333] dark:bg-[#c190ff] dark:hover:bg-[#b178ff] text-[#ffffff] dark:text-[#181e15] text-xs font-bold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
            >
              Start for free
            </Link>

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-[5px] border border-[rgba(24,30,21,0.25)] dark:border-[rgba(255,255,255,0.25)] text-[#181e15] dark:text-[#ffffff] focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Full-Width Desktop Mega Menu matching Semrush Layout */}
        {moreOpen && (
          <div
            id="navbar-more-tools-menu"
            role="menu"
            className="hidden lg:block absolute left-0 right-0 top-full bg-[#ffffff] dark:bg-[#0d0f0d] border-t border-b border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.14)] rounded-b-[20px] shadow-[0_24px_48px_-12px_rgba(24,30,21,0.16)] dark:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.7)] z-50"
          >
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 grid grid-cols-12 gap-8 items-start">
              {/* Left 4 Clean Category Columns (8/12) */}
              <div className="col-span-8 grid grid-cols-4 gap-6">
                {megaMenuColumns.map((col) => (
                  <div key={col.title}>
                    <h3 className="text-[13px] font-semibold text-[#181e15] dark:text-[#ffffff] mb-4">
                      {col.title}
                    </h3>
                    <ul className="space-y-2.5">
                      {col.links.map((item) => {
                        const active = location.pathname === item.path;
                        return (
                          <li key={`${col.title}-${item.name}`}>
                            <Link
                              to={item.path}
                              role="menuitem"
                              onClick={() => setMoreOpen(false)}
                              className={`block text-[13px] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] rounded-[4px] ${active
                                  ? 'font-semibold text-[#6d28d9] dark:text-[#c190ff]'
                                  : 'font-normal text-[#333333] dark:text-[#d1d2d5] hover:text-[#6d28d9] dark:hover:text-[#c190ff]'
                                }`}
                            >
                              {item.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    {col.ctaLink && (
                      <Link
                        to={col.ctaLink.path}
                        role="menuitem"
                        onClick={() => setMoreOpen(false)}
                        className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#181e15] dark:text-[#ffffff] underline underline-offset-4 hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors"
                      >
                        <span>{col.ctaLink.name}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              {/* Right Featured Visual Showcase Card (4/12) */}
              <div className="col-span-4 pl-2">
                <div className="rounded-[12px] p-5 bg-gradient-to-b from-[#d8f3ec] via-[#ebe7ff] to-[#d9c8ff] dark:from-[#16221e] dark:via-[#1c1a29] dark:to-[#291e3e] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                  {/* Floating Icon Pill Bar */}
                  <div className="bg-[#ffffff] dark:bg-[#111310] rounded-[10px] px-3 py-2 shadow-sm border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.12)] flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#c190ff]/30 text-[#6d28d9] dark:text-[#c190ff]">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                    <Scissors className="w-4 h-4 text-[#181e15] dark:text-[#ffffff]" />
                    <Archive className="w-4 h-4 text-[#181e15] dark:text-[#ffffff]" />
                    <Printer className="w-4 h-4 text-[#181e15] dark:text-[#ffffff]" />
                    <RefreshCw className="w-4 h-4 text-[#181e15] dark:text-[#ffffff]" />
                    <Maximize2 className="w-4 h-4 text-[#181e15] dark:text-[#ffffff]" />
                    <FileText className="w-4 h-4 text-[#181e15] dark:text-[#ffffff]" />
                  </div>

                  {/* Mini Studio Workspace Mock Card */}
                  <div className="bg-[#ffffff]/90 dark:bg-[#111310]/90 rounded-[10px] p-3.5 border border-[rgba(24,30,21,0.06)] dark:border-[rgba(255,255,255,0.1)] space-y-2.5">
                    <div className="h-2.5 w-24 rounded-full bg-[#e4e4e7] dark:bg-white/15" />
                    <div className="flex flex-col items-end gap-1.5">
                      <div className="h-2 w-28 rounded-full bg-[#e4e4e7] dark:bg-white/15" />
                      <div className="h-2 w-20 rounded-full bg-[#e4e4e7] dark:bg-white/15" />
                    </div>
                    <div className="mt-1 flex items-center justify-between px-3 py-2 rounded-full bg-[#ffffff] dark:bg-[#181c16] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.14)] text-[11px] text-[#333333] dark:text-[#d1d2d5]">
                      <span className="inline-flex items-center gap-1.5">
                        <Upload className="w-3 h-3 text-[#6d28d9] dark:text-[#c190ff]" />
                        Drop photo or PDF...
                      </span>
                      <span className="w-5 h-5 rounded-full bg-[#181e15] dark:bg-[#c190ff] text-[#ffffff] dark:text-[#181e15] inline-flex items-center justify-center">
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>

                <p className="mt-3.5 text-[13px] text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                  Your private image and PDF editing toolkit, running directly in your browser with zero file uploads.
                </p>

                <Link
                  to="/work-your-way"
                  role="menuitem"
                  onClick={() => setMoreOpen(false)}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#181e15] dark:text-[#ffffff] underline underline-offset-4 hover:text-[#6d28d9] dark:hover:text-[#c190ff] transition-colors"
                >
                  <span>Explore ImageTrim</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav aria-label="Mobile Navigation" className="lg:hidden px-3 sm:px-4 pt-2 pb-5 max-h-[calc(100vh-5.5rem)] overflow-y-auto border-b border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#ffffff] dark:bg-[#000000] shadow-md">
          <div className="grid grid-cols-2 gap-2 mt-2">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2 p-3 min-h-[44px] rounded-[10px] text-xs font-semibold transition-colors duration-200 ${location.pathname === '/'
                ? 'bg-[#181e15] text-[#ffffff] dark:bg-[#c190ff] dark:text-[#181e15]'
                : 'text-[#181e15] bg-[#f5f5f7] dark:bg-[#111310] dark:text-[#ffffff]'
                }`}
            >
              <Home className="w-4 h-4 text-[#6d28d9] dark:text-[#c190ff] shrink-0" />
              <span className="truncate">All Tools</span>
            </Link>
            {allNavLinks.map((link) => {
              const isActive = isPathActive(link.path);
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 p-3 min-h-[44px] rounded-[10px] text-xs font-semibold transition-colors duration-200 ${isActive
                    ? 'bg-[#181e15] text-[#ffffff] dark:bg-[#c190ff] dark:text-[#181e15]'
                    : 'text-[#181e15] bg-[#f5f5f7] dark:bg-[#111310] dark:text-[#ffffff]'
                    }`}
                >
                  <Icon className="w-4 h-4 text-[#6d28d9] dark:text-[#c190ff] shrink-0" />
                  <span className="truncate">{link.name}</span>
                </Link>
              );
            })}
          </div>
          <div className="mt-3 sm:hidden">
            <Link
              to="/compress-image"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center px-5 py-2.5 rounded-[100px] bg-[#181e15] dark:bg-[#c190ff] text-[#ffffff] dark:text-[#181e15] text-xs font-bold"
            >
              Start for free
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
