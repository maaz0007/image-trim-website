import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Sparkles } from 'lucide-react';
import FaqSection from './FaqSection';

/**
 * Query Fan-Out Content Section for AEO & GEO Optimization
 * Uses Semrush semantic tokens with WCAG 2.2 AA contrast.
 */
export default function ToolContentSection({ content }) {
  if (!content) return null;

  return (
    <div className="mt-10 sm:mt-14 space-y-8 sm:space-y-12">
      {/* 1. Next Step / Related Tools (Hub-and-Spoke Internal Linking) */}
      {content.nextSteps && content.nextSteps.length > 0 && (
        <section aria-labelledby="related-tools-heading" className="pt-4">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h2
              id="related-tools-heading"
              className="font-primary text-lg sm:text-xl font-semibold text-[#181e15] dark:text-[#ffffff] flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#6d28d9] dark:text-[#c190ff]" />
              Helpful Next Steps
            </h2>
            <Link
              to="/"
              className="text-xs font-bold text-[#6d28d9] dark:text-[#c190ff] hover:underline flex items-center gap-1 rounded-[5px]"
            >
              See all tools <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {content.nextSteps.map((step) => (
              <Link
                key={step.to}
                to={step.to}
                className="group p-4 rounded-[10px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#ffffff] dark:bg-[#111310] hover:border-[#181e15] dark:hover:border-[#c190ff] hover:shadow-sm transition-all duration-200 flex flex-col justify-between focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none"
              >
                <div>
                  <h3 className="text-sm font-semibold text-[#181e15] dark:text-[#ffffff] group-hover:text-[#6d28d9] dark:group-hover:text-[#c190ff] transition-colors duration-200">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[#333333] dark:text-[#d1d2d5] mt-1 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                <span className="mt-3 pt-2.5 border-t border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] inline-flex items-center gap-1 text-xs font-bold text-[#6d28d9] dark:text-[#c190ff]">
                  {step.cta} <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 2. AEO Direct Summary + Query Fan-Out Educational Guide */}
      <article className="p-4 sm:p-8 rounded-[10px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#ffffff] dark:bg-[#111310] shadow-xs space-y-6 sm:space-y-8">
        {/* Direct Summary Block */}
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6d28d9] dark:text-[#c190ff] mb-2">
            <BookOpen className="w-3.5 h-3.5" /> How This Tool Works
          </div>
          <h2 className="font-primary text-xl sm:text-2xl font-semibold text-[#181e15] dark:text-[#ffffff] mb-3">
            {content.heading}
          </h2>
          <p className="text-sm sm:text-base text-[#181e15] dark:text-[#d1d2d5] leading-relaxed bg-[#f5f5f7] dark:bg-[#181c16] p-4 rounded-[10px] border-l-4 border-[#c190ff]">
            {content.directSummary}
          </p>
          {content.citationUrl && content.citationLabel && (
            <p className="mt-2 text-xs text-[#333333] dark:text-[#d1d2d5]">
              Reference:{' '}
              <a
                href={content.citationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#6d28d9] dark:text-[#c190ff] hover:underline"
              >
                {content.citationLabel}
              </a>
            </p>
          )}
        </div>

        {/* 3-Step HowTo Section (synchronized with HowTo JSON-LD) */}
        {content.howToSteps && content.howToSteps.length > 0 && (
          <div>
            <h3 className="font-primary text-base sm:text-lg font-semibold text-[#181e15] dark:text-[#ffffff] mb-3">
              {content.howToTitle || 'How It Works in 3 Steps'}
            </h3>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {content.howToSteps.map((step, idx) => (
                <li
                  key={step.name}
                  className="p-4 rounded-[10px] border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#181c16]"
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#c190ff] text-[#181e15] text-[11px] font-bold mb-2">
                    {idx + 1}
                  </span>
                  <h4 className="text-sm font-semibold text-[#181e15] dark:text-[#ffffff] mb-1">
                    {step.name}
                  </h4>
                  <p className="text-xs text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Sub-Use-Case H3 Sections */}
        {content.subUseCases && content.subUseCases.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.subUseCases.map((item) => (
              <section key={item.title} className="space-y-2">
                <h3 className="text-sm sm:text-base font-semibold text-[#181e15] dark:text-[#ffffff] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6d28d9] dark:text-[#c190ff] flex-shrink-0 mt-0.5" />
                  <span>{item.title}</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#333333] dark:text-[#d1d2d5] leading-relaxed pl-6">
                  {item.body}
                </p>
              </section>
            ))}
          </div>
        )}

        {/* Structured HTML Quick Reference / Comparison Table */}
        {content.comparisonTable && (
          <div>
            <h3 className="font-primary text-base sm:text-lg font-semibold text-[#181e15] dark:text-[#ffffff] mb-3">
              {content.comparisonTable.title}
            </h3>
            <div className="overflow-x-auto rounded-[10px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#f5f5f7] dark:bg-[#181c16] border-b border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)]">
                    {content.comparisonTable.headers.map((header) => (
                      <th
                        key={header}
                        scope="col"
                        className="px-3 py-2.5 sm:px-4 sm:py-3 font-bold text-[#181e15] dark:text-[#ffffff] whitespace-nowrap"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(24,30,21,0.08)] dark:divide-[rgba(255,255,255,0.1)]">
                  {content.comparisonTable.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="hover:bg-[rgba(193,144,255,0.08)] transition-colors duration-100"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3 py-2.5 sm:px-4 sm:py-3 ${
                            cIdx === 0
                              ? 'font-semibold text-[#181e15] dark:text-[#ffffff]'
                              : 'text-[#333333] dark:text-[#d1d2d5]'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </article>

      {/* 3. Visible FAQ Section (Synchronized with FAQPage JSON-LD) */}
      {content.faqs && content.faqs.length > 0 && (
        <FaqSection customFaqs={content.faqs} />
      )}
    </div>
  );
}
