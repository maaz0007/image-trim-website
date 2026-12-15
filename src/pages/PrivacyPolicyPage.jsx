import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, EyeOff, Cpu } from 'lucide-react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';

export default function PrivacyPolicyPage() {
  const seo = PAGE_SEO.privacyPolicy;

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
          <ShieldCheck className="w-3.5 h-3.5" /> Our Privacy Promise
        </div>
        <h1 className="font-primary text-2xl sm:text-4xl font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff] mb-3">
          Privacy Policy
        </h1>
        <p className="text-sm text-[#333333] dark:text-[#d1d2d5]">
          Last updated: December 15, 2026 · ImageTrim (https://www.imagetrim.in)
        </p>
      </header>

      <div className="space-y-8 text-sm sm:text-base text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
        <section className="p-6 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#111310]">
          <h2 className="text-lg font-semibold text-[#181e15] dark:text-[#ffffff] mb-2 flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#6d28d9] dark:text-[#c190ff]" /> 1. Your Photos &amp; PDFs Are Never Uploaded
          </h2>
          <p>
            ImageTrim runs entirely inside your web browser. Compressing, resizing, cropping, editing DPI tags, removing backgrounds, adding watermarks, converting formats, Base64 encoding, and PDF editing all happen right on your own computer or phone. Your images and PDFs are never sent to or saved on an ImageTrim server.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[#181e15] dark:text-[#ffffff] flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#6d28d9] dark:text-[#c190ff]" /> 2. Background Remover Model Download
          </h2>
          <p>
            The first time you open the Background Remover, your browser downloads the cutout model files into its local cache so it can remove backgrounds offline on your device. The photos you edit are never sent out during this process.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[#181e15] dark:text-[#ffffff] flex items-center gap-2">
            <EyeOff className="w-4 h-4 text-[#6d28d9] dark:text-[#c190ff]" /> 3. Local Browser Storage &amp; Preferences
          </h2>
          <p>
            ImageTrim stores minimal non-identifying state locally in your browser:
          </p>
          <ul className="list-disc pl-6 space-y-1.5">
            <li>Theme preference (light or dark mode) in <code>localStorage</code> so your preferred appearance persists between visits.</li>
            <li>Session-level UI flags (such as showing download celebration confetti at most once per session) in <code>sessionStorage</code>.</li>
          </ul>
          <p>
            We do not require account registration, email addresses, passwords, or payment details, and we never sell personal data.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[#181e15] dark:text-[#ffffff]">4. External Infrastructure &amp; Hosting Logs</h2>
          <p>
            Standard static web hosting providers may record transient HTTP access metadata (such as requested page URLs, HTTP status codes, and timestamps) to keep the site reliable and defend against abuse. These access logs never contain file payloads you edit inside ImageTrim tools.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[#181e15] dark:text-[#ffffff]">5. Questions About Privacy</h2>
          <p>
            If you have questions or spot a privacy issue, please reach us via the <Link to="/contact" className="text-[#6d28d9] dark:text-[#c190ff] font-semibold hover:underline">Contact page</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}

