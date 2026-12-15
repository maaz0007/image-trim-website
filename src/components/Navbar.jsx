import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import logoIcon from '../assets/logo.png';
import {
  Sun, Moon, Menu, X, RefreshCw, Archive, Maximize2,
  FileText, Shield, RotateCw, Code2, Layers, Home, Scissors, Printer, ChevronDown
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
  ];

  const allNavLinks = [...popularLinks, ...moreLinks];

  const isPathActive = (linkPath) => {
    if (location.pathname === linkPath) return true;
    if (linkPath === '/compress-image' && ['/compress-image-under-100kb', '/compress-image-to-50kb'].includes(location.pathname)) return true;
    if (linkPath === '/resize-image' && ['/crop-image', '/passport-size-photo-maker'].includes(location.pathname)) return true;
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

      {/* Main Navigation Bar matching clean Semrush Header */}
      <div className="w-full backdrop-blur-md bg-[#e6f0ee]/95 dark:bg-[#090d0c]/95 border-b border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.12)]">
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

            {/* Dropdown Button for Remaining Tools */}
            <div ref={dropdownRef} className="relative">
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

              {moreOpen && (
                <div
                  id="navbar-more-tools-menu"
                  role="menu"
                  className="absolute left-0 mt-3 w-80 p-2 rounded-[10px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#ffffff] dark:bg-[#111310] shadow-xl z-50"
                >
                  <div className="grid grid-cols-1 gap-1">
                    {moreLinks.map((link) => {
                      const isActive = isPathActive(link.path);
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.path}
                          to={link.path}
                          role="menuitem"
                          onClick={() => setMoreOpen(false)}
                          className={`flex items-center gap-3 p-2.5 rounded-[10px] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] ${isActive
                              ? 'bg-[#c190ff]/25 text-[#181e15] dark:text-[#ffffff]'
                              : 'hover:bg-[#f5f5f7] dark:hover:bg-[#181c16] text-[#181e15] dark:text-[#ffffff]'
                            }`}
                        >
                          <div className="w-8 h-8 rounded-[5px] bg-[#f5f5f7] dark:bg-[#181c16] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.14)] flex items-center justify-center text-[#6d28d9] dark:text-[#c190ff] shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold leading-tight">{link.name}</div>
                            <div className="text-[11px] text-[#333333] dark:text-[#d1d2d5] truncate mt-0.5">
                              {link.desc}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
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
