import React from 'react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { TOOL_CONTENT } from '../seo/toolContent';
import WorkYourWaySection from '../components/WorkYourWaySection';
import ToolContentSection from '../components/ToolContentSection';
import { FileText, Smartphone, Terminal, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function WorkYourWayPage() {
  const seo = PAGE_SEO.workYourWay;
  const content = TOOL_CONTENT.workYourWay;

  const pillars = [
    {
      icon: <FileText className="w-5 h-5 text-[#6d28d9] dark:text-[#c190ff]" />,
      title: 'Document & PDF Tasks',
      subtitle: 'Images, Merging & Compression',
      description:
        'Turn scans and photos into multi-page PDFs, shrink large PDF files to fit upload limits, or pull pages back out as clean images.',
      cta: 'Open PDF Tools',
      link: '/image-to-pdf',
    },
    {
      icon: <Smartphone className="w-5 h-5 text-[#6d28d9] dark:text-[#c190ff]" />,
      title: 'Quick Phone Edits',
      subtitle: 'No App Install Needed',
      description:
        'Crop, compress, and convert photos directly in Safari or Chrome on your phone without installing anything or uploading personal photos.',
      cta: 'Compress on Mobile',
      link: '/compress-image',
    },
    {
      icon: <Terminal className="w-5 h-5 text-[#6d28d9] dark:text-[#c190ff]" />,
      title: 'Batch & Developer Tools',
      subtitle: 'ZIP Folders & Base64',
      description:
        'Convert up to 50 images together into one ZIP download, or grab Base64 Data URI strings for quick HTML and CSS embeds.',
      cta: 'Open Bulk Converter',
      link: '/bulk-image-converter',
    },
  ];

  return (
    <div className="py-6 sm:py-10">
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        canonical={seo.canonical}
        toolName={seo.toolName}
        toolCategory={seo.toolCategory}
        breadcrumbs={seo.breadcrumbs}
        faqList={content.faqs}
      />

      <div className="text-center max-w-2xl mx-auto px-4 mb-2">
        <h1 className="font-primary text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff] mb-3">
          Tailored Image <span className="text-[#6d28d9] dark:text-[#c190ff]">Workflows</span>
        </h1>
        <p className="text-sm sm:text-base text-[#333333] dark:text-[#d1d2d5]">
          Document PDF tools, mobile touch compression, and developer batch utilities, all running 100% inside your browser.
        </p>
      </div>

      {/* 3-Card Showcase Component */}
      <WorkYourWaySection hideHeader={true} />

      {/* Feature Deep Dive */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] shadow-xs mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" /> Tailored Workflows
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff]">
            Built for Everyday Tasks
          </h2>
          <p className="mt-2 text-sm text-[#333333] dark:text-[#d1d2d5]">
            Pick the tool setup that matches what you need to finish today.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((p, idx) => (
            <div
              key={idx}
              className="p-6 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310] shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-lg bg-[rgba(24,30,21,0.04)] dark:bg-[rgba(255,255,255,0.06)] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] flex items-center justify-center mb-4">
                  {p.icon}
                </div>
                <h3 className="text-base font-semibold text-[#181e15] dark:text-[#ffffff] mb-1">
                  {p.title}
                </h3>
                <div className="text-xs font-semibold text-[#6d28d9] dark:text-[#c190ff] mb-2.5">
                  {p.subtitle}
                </div>
                <p className="text-xs sm:text-sm text-[#333333] dark:text-[#d1d2d5] leading-relaxed mb-6">
                  {p.description}
                </p>
              </div>

              <Link
                to={p.link}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#181e15] text-[#ffffff] hover:bg-[#333333] dark:bg-[#ffffff] dark:text-[#181e15] dark:hover:bg-slate-200 text-xs font-bold transition-colors"
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>

        <ToolContentSection content={content} />
      </div>
    </div>
  );
}
