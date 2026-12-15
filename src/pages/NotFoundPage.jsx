import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Archive, Scissors, Maximize2, FileText, ArrowRight, AlertTriangle } from 'lucide-react';
import SEO from '../components/SEO';

const POPULAR_TOOLS = [
  { to: '/compress-image', label: 'Compress Image', desc: 'Shrink JPG, PNG & WebP under target KB', icon: Archive },
  { to: '/remove-background', label: 'Remove Background', desc: 'Transparent PNG cutout on-device', icon: Scissors },
  { to: '/ssc-photo-and-signature-resize', label: 'SSC Photo & Signature', desc: 'Exact 3.5×4.5cm & 20–50KB resize', icon: Maximize2 },
  { to: '/image-to-pdf', label: 'Image to PDF & Suite', desc: 'Convert, compress, merge & split PDFs', icon: FileText },
];

export default function NotFoundPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 text-center">
      <SEO
        title="404 - Page Not Found | ImageTrim"
        description="The page you are looking for could not be found on ImageTrim. Return to the homepage or open one of our free browser image and PDF tools."
        canonical="/404"
        noindex={true}
      />

      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 mb-4">
        <AlertTriangle className="w-3.5 h-3.5" /> HTTP 404
      </div>

      <h1 className="font-primary text-3xl sm:text-5xl font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff] mb-3">
        404 - Page Not Found
      </h1>
      <p className="text-sm sm:text-base text-[#333333] dark:text-[#d1d2d5] max-w-lg mx-auto mb-8">
        The link may have moved or the URL has a typo. You can head back home or jump straight into one of our free browser tools below.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-[100px] bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-sm font-bold shadow-sm transition-colors"
        >
          <Home className="w-4 h-4" /> Go to Homepage
        </Link>
        <Link
          to="/compress-image-under-100kb"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-[100px] border border-[rgba(24,30,21,0.2)] dark:border-[rgba(255,255,255,0.22)] text-[#181e15] dark:text-[#ffffff] text-sm font-semibold hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-colors"
        >
          Compress Under 100KB <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
        {POPULAR_TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.to}
              to={tool.to}
              className="p-4 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310] hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-all flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-lg bg-[#f5f5f7] dark:bg-[#181c16] flex items-center justify-center text-[#6d28d9] dark:text-[#c190ff] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#181e15] dark:text-[#ffffff]">{tool.label}</h2>
                <p className="text-xs text-[#333333] dark:text-[#d1d2d5] mt-0.5">{tool.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

