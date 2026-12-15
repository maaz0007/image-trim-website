import React from 'react';
import { Link } from 'react-router-dom';
import { FileCheck } from 'lucide-react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';

export default function TermsPage() {
  const seo = PAGE_SEO.terms;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        canonical={seo.canonical}
        breadcrumbs={seo.breadcrumbs}
      />

      <header className="mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#f5f5f7] dark:bg-[#181c16] text-[#6d28d9] dark:text-[#c190ff] border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] mb-4">
          <FileCheck className="w-3.5 h-3.5" /> Usage Guidelines
        </div>
        <h1 className="font-primary text-2xl sm:text-4xl font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff] mb-3">
          Terms of Use
        </h1>
        <p className="text-sm text-[#333333] dark:text-[#d1d2d5]">
          Last updated: December 15, 2026 · ImageTrim (https://www.imagetrim.in)
        </p>
      </header>

      <div className="space-y-8 text-sm sm:text-base text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-[#181e15] dark:text-[#ffffff]">1. Free Personal &amp; Commercial Access</h2>
          <p>
            ImageTrim provides browser-based image compression, resizing, cropping, background removal, DPI editing, watermarking, format conversion, Base64 encoding, and PDF utilities free of charge with no signup and no added watermarks for both personal and commercial projects.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-[#181e15] dark:text-[#ffffff]">2. Ownership &amp; Responsibility for Content</h2>
          <p>
            You retain 100% ownership and copyright over every image and PDF you process. Because files stay on your device, you are solely responsible for ensuring you hold the necessary rights to edit, convert, or publish your media and that outputs meet your specific portal or printing requirements before submission.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-[#181e15] dark:text-[#ffffff]">3. Acceptable Use</h2>
          <p>
            You agree not to attempt to disrupt hosting availability, scrape or mirror the site maliciously, or use automated tools that degrade access for other users.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-[#181e15] dark:text-[#ffffff]">4. Disclaimer of Warranties</h2>
          <p>
            ImageTrim tools execute directly inside your web browser and depend on your browser&apos;s canvas and WebAssembly codecs. Services are provided &ldquo;as is&rdquo; without warranties regarding exact acceptance by external third-party portals. Always inspect downloaded previews before submitting critical documents.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-[#181e15] dark:text-[#ffffff]">5. Contact</h2>
          <p>
            Questions regarding these terms may be sent through our <Link to="/contact" className="text-[#6d28d9] dark:text-[#c190ff] font-semibold hover:underline">Contact page</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}

