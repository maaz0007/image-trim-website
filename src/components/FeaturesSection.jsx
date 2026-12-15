import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  RefreshCw, Archive, Maximize2, FileText,
  Shield, RotateCw, Code2, Layers, LayoutGrid, ArrowRight, Scissors, Printer, Crop, UserCheck
} from 'lucide-react';

export default function FeaturesSection() {
  const [activeTab, setActiveTab] = useState('all');

  const tabs = [
    { id: 'all', label: 'All', icon: LayoutGrid },
    { id: 'dpi', label: 'DPI & Quality', icon: Printer },
    { id: 'remove-bg', label: 'Remove BG', icon: Scissors },
    { id: 'convert', label: 'Convert', icon: RefreshCw },
    { id: 'compress', label: 'Compress', icon: Archive },
    { id: 'resize', label: 'Resize & Crop', icon: Maximize2 },
    { id: 'pdf', label: 'PDF', icon: FileText },
    { id: 'watermark', label: 'Watermark', icon: Shield },
    { id: 'rotate', label: 'Rotate', icon: RotateCw },
    { id: 'base64', label: 'Base64', icon: Code2 },
    { id: 'bulk', label: 'Bulk', icon: Layers },
  ];

  const tools = [
    {
      id: 'dpi',
      title: 'Change Image DPI',
      desc: 'Set 200, 300, or 600 DPI for print, check existing print size, boost sharpness, or upscale resolution.',
      ctaText: 'Change Image DPI',
      icon: Printer,
      badge: 'New!',
      iconBg: '#c190ff',
      path: '/change-image-dpi'
    },
    {
      id: 'remove-bg',
      title: 'Remove Background',
      desc: 'Erase busy photo backgrounds in seconds and save a transparent PNG or clean white backdrop.',
      ctaText: 'Remove Background Free',
      icon: Scissors,
      badge: 'New!',
      iconBg: '#181e15',
      path: '/remove-background'
    },
    {
      id: 'convert',
      title: 'Image Converter',
      desc: 'Switch between JPG, PNG, WebP, AVIF, BMP, TIFF, and SVG right in your browser.',
      ctaText: 'Convert JPG, PNG & WebP',
      icon: RefreshCw,
      path: '/image-converter'
    },
    {
      id: 'compress',
      title: 'Image Compressor',
      desc: 'Make JPG, PNG, and WebP files smaller or target an exact limit like 50KB or 100KB.',
      ctaText: 'Compress Image Online',
      icon: Archive,
      path: '/compress-image'
    },
    {
      id: 'resize',
      title: 'Resize Image',
      desc: 'Change pixel width and height, keep proportions locked, or pick social media sizes.',
      ctaText: 'Resize Image Pixels',
      icon: Maximize2,
      path: '/resize-image'
    },
    {
      id: 'resize',
      title: 'Crop Image',
      desc: 'Drag to crop your photo into a 1:1 square, 16:9 frame, 4:3, or any custom shape.',
      ctaText: 'Crop Image Frame',
      icon: Crop,
      path: '/crop-image'
    },
    {
      id: 'resize',
      title: 'Passport Size Photo',
      desc: 'Size 35×45mm (India/UK) and 2×2 inch (US/Visa) passport photos at 300 DPI.',
      ctaText: 'Make Passport Photo',
      icon: UserCheck,
      path: '/passport-size-photo-maker'
    },
    {
      id: 'pdf',
      title: 'Image to PDF & PDF Suite',
      desc: 'Turn photos into a PDF, shrink large PDFs, extract pages as images, merge, or split files.',
      ctaText: 'Open Image to PDF Suite',
      icon: FileText,
      path: '/image-to-pdf'
    },
    {
      id: 'watermark',
      title: 'Watermark Image Studio',
      desc: 'Add your name, brand logo, or tiled copyright text anywhere over your photo.',
      ctaText: 'Watermark Image Online',
      icon: Shield,
      path: '/watermark-image'
    },
    {
      id: 'rotate',
      title: 'Rotate & Flip Image',
      desc: 'Turn sideways photos upright, straighten tilted horizons, or mirror flip selfies.',
      ctaText: 'Rotate & Flip Image',
      icon: RotateCw,
      path: '/rotate-image'
    },
    {
      id: 'base64',
      title: 'Image to Base64 Tool',
      desc: 'Copy an image as a Base64 Data URI string or turn pasted Base64 code back into an image.',
      ctaText: 'Encode Image to Base64',
      icon: Code2,
      path: '/image-to-base64'
    },
    {
      id: 'bulk',
      title: 'Bulk Image Converter',
      desc: 'Convert up to 50 photos together at once and grab them all in a single ZIP download.',
      ctaText: 'Bulk Convert Images',
      icon: Layers,
      path: '/bulk-image-converter'
    },
  ];

  const popularWorkflows = [
    { label: 'Compress Image Under 100KB', to: '/compress-image-under-100kb' },
    { label: 'Compress Image to 50KB', to: '/compress-image-to-50kb' },
    { label: 'Compress Image to 20KB', to: '/compress-image-to-20kb' },
    { label: 'SSC Photo & Signature Resize', to: '/ssc-photo-and-signature-resize' },
    { label: 'UPSC Photo Resize', to: '/upsc-photo-resize' },
    { label: 'PAN Card Photo & Sign', to: '/pan-card-photo-signature-resize' },
    { label: 'Passport 4×6 Print Sheet', to: '/passport-photo-4x6-print-sheet' },
    { label: 'Photo Size Kam Kare (Hindi)', to: '/hindi/photo-ka-size-kam-kare' },
    { label: 'JPG to WebP Converter', to: '/jpg-to-webp-converter' },
    { label: 'PNG to JPG Converter', to: '/png-to-jpg-converter' },
    { label: 'Passport Size Photo Maker', to: '/passport-size-photo-maker' },
    { label: 'Crop Image Online', to: '/crop-image' },
  ];

  const filteredTools = activeTab === 'all'
    ? tools
    : tools.filter((tool) => tool.id === activeTab);

  return (
    <section aria-labelledby="all-tools-heading" className="pb-10 sm:pb-12 pt-2 sm:pt-4 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
      {/* <div className="text-center mb-6">
        <h2
          id="all-tools-heading"
          className="font-primary text-2xl sm:text-3xl font-bold text-[#181e15] dark:text-[#ffffff]"
        >
          Free Browser-Based Image &amp; PDF Tools
        </h2>
      </div> */}

      {/* Tabs Bar */}
      {/* <div className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto pb-4 mb-8 scrollbar-none">
        <div className="p-1 rounded-[100px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#ffffff] dark:bg-[#111310] shadow-sm flex items-center gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-[100px] text-xs font-semibold transition-all duration-200 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none ${isActive
                  ? 'bg-[#181e15] text-[#ffffff] dark:bg-[#c190ff] dark:text-[#181e15] shadow-sm'
                  : 'text-[#333333] dark:text-[#d1d2d5] hover:text-[#181e15] dark:hover:text-[#ffffff] hover:bg-[rgba(24,30,21,0.06)] dark:hover:bg-[rgba(255,255,255,0.08)]'
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div> */}

      {/* Semantic <Link> Tool Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {filteredTools.map((tool) => {
          const Icon = tool.icon;
          const isRaisedIcon = tool.iconBg === '#c190ff';
          const isDarkIcon = tool.iconBg === '#181e15';
          return (
            <Link
              key={tool.path}
              to={tool.path}
              className="group p-4 sm:p-6 rounded-[10px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#ffffff] dark:bg-[#111310] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#181e15] dark:hover:border-[#c190ff] flex flex-col justify-between focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-10 h-10 rounded-[10px] flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${isRaisedIcon
                      ? 'bg-[#c190ff] text-[#181e15]'
                      : isDarkIcon
                        ? 'bg-[#181e15] text-[#ffffff] dark:bg-[#c190ff] dark:text-[#181e15]'
                        : 'bg-[#f5f5f7] dark:bg-[#181c16] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.14)] text-[#6d28d9] dark:text-[#c190ff]'
                      }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  {tool.badge && (
                    <span className="px-2.5 py-0.5 rounded-[100px] text-xs font-bold tracking-tight bg-[#c190ff] text-[#181e15]">
                      {tool.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-primary text-base font-semibold text-[#181e15] dark:text-[#ffffff] mb-1.5 group-hover:text-[#6d28d9] dark:group-hover:text-[#c190ff] transition-colors duration-200">
                  {tool.title}
                </h3>
                <p className="text-xs text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                  {tool.desc}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] flex items-center justify-between text-xs font-bold text-[#6d28d9] dark:text-[#c190ff]">
                <span>{tool.ctaText}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Topic Cluster Shortcuts */}
      <div className="mt-8 p-4 sm:p-5 rounded-[10px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#ffffff] dark:bg-[#111310] flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
          Popular Quick Tasks:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {popularWorkflows.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="px-3.5 py-1.5 rounded-[100px] text-xs font-semibold border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#f5f5f7] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:bg-[#c190ff] hover:text-[#181e15] hover:border-[#c190ff] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
