import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageSquare, CheckCircle2, ShieldCheck } from 'lucide-react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { useToast } from '../context/ToastContext';

export default function ContactPage() {
  const seo = PAGE_SEO.contact;
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Bug Report');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      showToast('Please fill out your name, email, and message.', 'error');
      return;
    }

    const subject = encodeURIComponent(`[ImageTrim ${topic}] from ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\nMessage:\n${message.trim()}`
    );
    window.location.href = `mailto:support@imagetrim.in?subject=${subject}&body=${body}`;
    setSubmitted(true);
    showToast('Opened your email client with the support message ready to send.', 'success');
  };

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
          <MessageSquare className="w-3.5 h-3.5" /> Support &amp; Feedback
        </div>
        <h1 className="font-primary text-2xl sm:text-4xl font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff] mb-3">
          Contact ImageTrim Support
        </h1>
        <p className="text-sm sm:text-base text-[#333333] dark:text-[#d1d2d5]">
          Report a bug, suggest a format or tool enhancement, or ask about browser compatibility.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-4">
          <div className="p-5 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310]">
            <Mail className="w-5 h-5 text-[#6d28d9] dark:text-[#c190ff] mb-2" />
            <h2 className="text-sm font-semibold text-[#181e15] dark:text-[#ffffff] mb-1">Direct Support Email</h2>
            <p className="text-xs text-[#333333] dark:text-[#d1d2d5] mb-2">
              For bug reports, browser feedback, or feature requests:
            </p>
            <a
              href="mailto:support@imagetrim.in"
              className="text-sm font-bold text-[#6d28d9] dark:text-[#c190ff] hover:underline"
            >
              support@imagetrim.in
            </a>
          </div>

          <div className="p-5 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#111310]">
            <ShieldCheck className="w-5 h-5 text-[#6d28d9] dark:text-[#c190ff] mb-2" />
            <h2 className="text-sm font-semibold text-[#181e15] dark:text-[#ffffff] mb-1">Privacy Note</h2>
            <p className="text-xs text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
              Do not attach sensitive ID photos unless needed, as all ImageTrim processing happens on your own device. Review our <Link to="/privacy-policy" className="text-[#6d28d9] dark:text-[#c190ff] font-semibold hover:underline">Privacy Policy</Link> anytime.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="md:col-span-7 p-6 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310] space-y-4"
        >
          {submitted && (
            <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Your default mail client was launched to send the message to support@imagetrim.in.</span>
            </div>
          )}

          <div>
            <label htmlFor="contact-name" className="block text-xs font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
              Your Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Verma"
              className="w-full px-3.5 py-2.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-white dark:bg-[#181c16] text-sm text-[#181e15] dark:text-[#ffffff] outline-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-email" className="block text-xs font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-white dark:bg-[#181c16] text-sm text-[#181e15] dark:text-[#ffffff] outline-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
              />
            </div>

            <div>
              <label htmlFor="contact-topic" className="block text-xs font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
                Topic
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-white dark:bg-[#181c16] text-sm text-[#181e15] dark:text-[#ffffff] outline-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
              >
                <option value="Bug Report">Bug Report</option>
                <option value="Feature Request">Feature Request</option>
                <option value="Format Support">Format / Browser Support</option>
                <option value="General Inquiry">General Inquiry</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Include your browser name, tool used, and steps to reproduce if reporting an issue..."
              className="w-full px-3.5 py-2.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-white dark:bg-[#181c16] text-sm text-[#181e15] dark:text-[#ffffff] outline-none resize-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
            />
          </div>

          <button
            type="submit"
            className="w-full px-6 py-3 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-sm font-bold shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
          >
            Draft Support Email
          </button>
        </form>
      </div>
    </div>
  );
}

