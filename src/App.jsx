import React, { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import NotFoundPage from './pages/NotFoundPage';
import { recordRecentTool } from './utils/storageUtils';

// Route-level code splitting for faster LCP & lower initial JS bundle
const HomePage = lazy(() => import('./pages/HomePage'));
const ConvertPage = lazy(() => import('./pages/ConvertPage'));
const CompressPage = lazy(() => import('./pages/CompressPage'));
const ResizePage = lazy(() => import('./pages/ResizePage'));
const PdfPage = lazy(() => import('./pages/PdfPage'));
const WatermarkPage = lazy(() => import('./pages/WatermarkPage'));
const RotatePage = lazy(() => import('./pages/RotatePage'));
const Base64Page = lazy(() => import('./pages/Base64Page'));
const BulkPage = lazy(() => import('./pages/BulkPage'));
const WorkYourWayPage = lazy(() => import('./pages/WorkYourWayPage'));
const RemoveBg = lazy(() => import('./pages/RemoveBg'));
const DpiPage = lazy(() => import('./pages/DpiPage'));
const PassportSheetPage = lazy(() => import('./pages/PassportSheetPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    recordRecentTool(pathname);
  }, [pathname]);
  return null;
}

function PageFallback() {
  return (
    <div
      className="w-full px-3 sm:px-5 lg:px-6 py-4"
      aria-live="polite"
      aria-label="Preparing tool workspace"
    >
      <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d0d12] min-h-[420px] p-5 sm:p-6 flex flex-col gap-4">
        <div className="h-5 w-48 rounded-md bg-slate-100 dark:bg-white/10 animate-pulse" />
        <div className="h-8 w-80 max-w-full rounded-md bg-slate-100 dark:bg-white/10 animate-pulse" />
        <div className="flex-1 min-h-[260px] rounded-xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.02]" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-[#c190ff] selection:text-[#181e15]">
      <ScrollToTop />
      <Navbar />

      <main className="flex-grow">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Central Home Hub */}
            <Route path="/" element={<HomePage />} />

            {/* Canonical SEO-Friendly Tool & Topic Cluster Routes */}
            <Route path="/compress-image" element={<CompressPage seoKey="compress" />} />
            <Route
              path="/compress-image-under-100kb"
              element={<CompressPage seoKey="compress100kb" initialTargetKB={100} />}
            />
            <Route
              path="/compress-image-to-50kb"
              element={<CompressPage seoKey="compress50kb" initialTargetKB={50} />}
            />

            <Route path="/resize-image" element={<ResizePage seoKey="resize" initialTab="resize" />} />
            <Route path="/crop-image" element={<ResizePage seoKey="crop" initialTab="crop" />} />
            <Route
              path="/passport-size-photo-maker"
              element={<ResizePage seoKey="passport" initialTab="resize" isPassportMode={true} />}
            />

            <Route path="/remove-background" element={<RemoveBg seoKey="removeBg" />} />

            <Route path="/image-converter" element={<ConvertPage seoKey="convert" />} />
            <Route
              path="/jpg-to-webp-converter"
              element={
                <ConvertPage
                  seoKey="jpgToWebp"
                  initialPresetId="jpg-to-webp"
                  initialFormat="image/webp"
                />
              }
            />
            <Route
              path="/png-to-jpg-converter"
              element={
                <ConvertPage
                  seoKey="pngToJpg"
                  initialPresetId="png-to-jpg"
                  initialFormat="image/jpeg"
                />
              }
            />

            <Route
              path="/image-to-pdf"
              element={<PdfPage seoKey="pdf" initialTool="img-to-pdf" />}
            />
            <Route path="/change-image-dpi" element={<DpiPage seoKey="dpi" />} />
            <Route path="/watermark-image" element={<WatermarkPage seoKey="watermark" />} />
            <Route path="/rotate-image" element={<RotatePage seoKey="rotate" />} />
            <Route path="/image-to-base64" element={<Base64Page seoKey="base64" />} />
            <Route path="/bulk-image-converter" element={<BulkPage seoKey="bulk" />} />
            <Route path="/work-your-way" element={<WorkYourWayPage />} />

            {/* High-Intent India Form & Print Sheet Routes */}
            <Route
              path="/compress-image-to-20kb"
              element={<CompressPage seoKey="compress20kb" initialTargetKB={20} />}
            />
            <Route
              path="/ssc-photo-and-signature-resize"
              element={
                <ResizePage
                  seoKey="sscPhoto"
                  initialTab="resize"
                  isPassportMode={true}
                  initialPresetId="ssc-photo"
                />
              }
            />
            <Route
              path="/upsc-photo-resize"
              element={
                <ResizePage
                  seoKey="upscPhoto"
                  initialTab="resize"
                  isPassportMode={true}
                  initialPresetId="upsc-photo"
                />
              }
            />
            <Route
              path="/pan-card-photo-signature-resize"
              element={
                <ResizePage
                  seoKey="panCardPhoto"
                  initialTab="resize"
                  isPassportMode={true}
                  initialPresetId="pan-nsdl-photo"
                />
              }
            />
            <Route
              path="/passport-photo-4x6-print-sheet"
              element={<PassportSheetPage seoKey="passportSheet" />}
            />
            <Route
              path="/hindi/photo-ka-size-kam-kare"
              element={<CompressPage seoKey="hindiCompress" initialTargetKB={50} locale="hi" />}
            />

            {/* Trust & Legal Routes */}
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Client-Side Redirects for Legacy Routes (also enforced via 301 at hosting edge) */}
            <Route path="/compress" element={<Navigate to="/compress-image" replace />} />
            <Route path="/convert" element={<Navigate to="/image-converter" replace />} />
            <Route path="/resize" element={<Navigate to="/resize-image" replace />} />
            <Route path="/crop" element={<Navigate to="/crop-image" replace />} />
            <Route path="/pdf" element={<Navigate to="/image-to-pdf" replace />} />
            <Route path="/dpi" element={<Navigate to="/change-image-dpi" replace />} />
            <Route path="/dpi-converter" element={<Navigate to="/change-image-dpi" replace />} />
            <Route path="/check-dpi" element={<Navigate to="/change-image-dpi" replace />} />
            <Route path="/remove-bg" element={<Navigate to="/remove-background" replace />} />
            <Route path="/removebg" element={<Navigate to="/remove-background" replace />} />
            <Route path="/watermark" element={<Navigate to="/watermark-image" replace />} />
            <Route path="/rotate" element={<Navigate to="/rotate-image" replace />} />
            <Route path="/base64" element={<Navigate to="/image-to-base64" replace />} />
            <Route path="/bulk" element={<Navigate to="/bulk-image-converter" replace />} />

            {/* Legacy .html redirects */}
            <Route path="/dpi.html" element={<Navigate to="/change-image-dpi" replace />} />
            <Route path="/remove-bg.html" element={<Navigate to="/remove-background" replace />} />
            <Route path="/convert.html" element={<Navigate to="/image-converter" replace />} />
            <Route path="/compress.html" element={<Navigate to="/compress-image" replace />} />
            <Route path="/resize.html" element={<Navigate to="/resize-image" replace />} />
            <Route path="/pdf.html" element={<Navigate to="/image-to-pdf" replace />} />
            <Route path="/watermark.html" element={<Navigate to="/watermark-image" replace />} />
            <Route path="/rotate.html" element={<Navigate to="/rotate-image" replace />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />

            {/* 404 Not Found Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
