import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, Cpu, ArrowRight, MapPin, User } from 'lucide-react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';

export default function AboutPage() {
  const seo = PAGE_SEO.about;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        canonical={seo.canonical}
        breadcrumbs={seo.breadcrumbs}
      />

      <header className="mb-7 sm:mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#f5f5f7] dark:bg-[#181c16] text-[#6d28d9] dark:text-[#c190ff] border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] mb-4">
          <Zap className="w-3.5 h-3.5" /> About ImageTrim
        </div>
        <h1 className="font-primary text-2xl sm:text-4xl font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff] mb-3">
          Fast, Private Image &amp; PDF Utilities Built for the Browser
        </h1>
        <p className="text-sm sm:text-base text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
          ImageTrim puts 12 free image and PDF tools in one place, right inside your browser, with no accounts, no wait queues, and no watermarks.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        <div className="p-6 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310]">
          <ShieldCheck className="w-6 h-6 text-[#6d28d9] dark:text-[#c190ff] mb-3" />
          <h2 className="text-base font-semibold text-[#181e15] dark:text-[#ffffff] mb-2">Your Files Stay on Your Device</h2>
          <p className="text-xs sm:text-sm text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
            Most online converters ask you to upload passport photos, signatures, invoices, and product shots to someone else&apos;s server. ImageTrim does the work right inside your browser, so personal files never leave your computer or phone.
          </p>
        </div>

        <div className="p-6 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310]">
          <Cpu className="w-6 h-6 text-[#6d28d9] dark:text-[#c190ff] mb-3" />
          <h2 className="text-base font-semibold text-[#181e15] dark:text-[#ffffff] mb-2">12 Free Tools in One Place</h2>
          <p className="text-xs sm:text-sm text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
            Whether you need a photo under 20KB, 50KB, or 100KB for an exam form, 300 DPI for printing, a transparent background cutout, a 4×6 print sheet, or a smaller PDF, everything opens right away.
          </p>
        </div>
      </div>

      {/* Founder & Story Block */}
      <section className="p-6 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310] mb-8">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          {/* Founder Photo Placeholder */}
          <div
            aria-label="Founder profile photo placeholder"
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#f5f5f7] dark:bg-[#181c16] border border-dashed border-[rgba(24,30,21,0.22)] dark:border-[rgba(255,255,255,0.24)] flex flex-col items-center justify-center text-[#6d28d9] dark:text-[#c190ff] shrink-0"
          >
            <User className="w-7 h-7 mb-1" />
            <span className="text-[10px] font-semibold">Founder Photo</span>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-semibold text-[#181e15] dark:text-[#ffffff]">
                Built by [Founder Name]
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f5f5f7] dark:bg-[#181c16] text-[#333333] dark:text-[#d1d2d5] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.12)]">
                <MapPin className="w-3 h-3 text-[#6d28d9] dark:text-[#c190ff]" /> Patna, Bihar, India
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
              ImageTrim was built in Patna, Bihar, India after seeing how often students, government exam applicants, and small creators run into bloated, ad-heavy websites just to resize a passport photo under 50KB or compress a signature to 20KB. The goal was straightforward: give everyone a fast, clean workspace that opens immediately with zero logins, zero popups blocking the buttons, and strict privacy where Aadhaar cards, PAN scans, and personal photos never leave your own browser.
            </p>
          </div>
        </div>
      </section>

      <div className="p-6 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#111310] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#181e15] dark:text-[#ffffff]">Need to fix or shrink an image?</h2>
          <p className="text-xs sm:text-sm text-[#333333] dark:text-[#d1d2d5] mt-1">
            Open any tool right away, with no signup needed.
          </p>
        </div>
        <Link
          to="/compress-image"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[100px] bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-xs sm:text-sm font-bold transition-colors shrink-0"
        >
          <span>Open Smart Compressor</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

