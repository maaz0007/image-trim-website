/**
 * Centralized Technical SEO, AEO & GEO Configuration for ImageTrim
 * Canonical Domain: https://www.imagetrim.in
 */

export const SITE_URL = 'https://www.imagetrim.in';
export const SITE_NAME = 'ImageTrim';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/logo.svg`;
export const TWITTER_HANDLE = '';

export const GLOBAL_ORGANIZATION_SCHEMA = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: {
    '@type': 'ImageObject',
    url: `${SITE_URL}/logo.svg`,
    width: 512,
    height: 512,
  },
};

export const GLOBAL_WEBSITE_SCHEMA = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  description:
    'Free, browser-based image compressor, resizer, cropper, background remover, DPI changer, and converter with no signup and no watermark.',
  publisher: {
    '@id': `${SITE_URL}/#organization`,
  },
  inLanguage: 'en-IN',
};

export const HOME_WEB_APP_SCHEMA = {
  '@type': 'WebApplication',
  '@id': `${SITE_URL}/#webapp`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'All modern web browsers',
  browserRequirements: 'Requires JavaScript and HTML5 Canvas',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'INR',
  },
  description:
    'Free, no-signup, browser-based image utility suite to compress, crop, resize, convert JPG/PNG/WebP, change DPI, and remove backgrounds privately.',
  creator: {
    '@id': `${SITE_URL}/#organization`,
  },
};

export const DEFAULT_SEO = {
  title: 'ImageTrim - Free Online Image Compressor, Resizer, Crop & Converter',
  description:
    'Free, browser-based image compressor, resizer, converter & background remover. No signup, no watermark, 100% private on-device tools.',
  keywords:
    'free online image compressor, crop and resize image online, remove background, convert JPG PNG WebP',
  canonical: `${SITE_URL}/`,
  ogType: 'website',
  ogImage: DEFAULT_OG_IMAGE,
};

export const PAGE_SEO = {
  home: {
    path: '/',
    title: 'ImageTrim - Free Online Image Compressor, Resizer, Crop & Converter',
    description:
      'Free, browser-based image compressor, resizer, converter & background remover. No signup, no watermark, 100% private on-device tools.',
    keywords:
      'free online image compressor, crop and resize image online, remove background, convert JPG PNG WebP',
    canonical: `${SITE_URL}/`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Free Online Image Utility Suite',
    h1Prefix: 'Free Online Image Compressor,',
    h1Accent: 'Resizer & Converter',
    heroSubtitle:
      'Compress images, crop and resize photos, remove backgrounds, change DPI, and convert JPG, PNG, WebP, or PDF right in your browser.',
  },
  compress: {
    path: '/compress-image',
    title: 'Free Online Image Compressor - Reduce JPG, PNG & WebP Size | ImageTrim',
    description:
      'Free online image compressor with no signup or watermark. Fast browser-based JPG, PNG & WebP compression to cut size up to 90% privately.',
    keywords:
      'free online image compressor, compress image online, reduce jpg file size, compress png without losing quality',
    canonical: `${SITE_URL}/compress-image`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Smart Image Compressor',
    h1Prefix: 'Free Online Image',
    h1Accent: 'Compressor',
    heroSubtitle:
      'Shrink JPG, PNG, and WebP photos to exact KB or MB sizes right in your browser, with no signup and no watermarks.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Compress Image', item: '/compress-image' },
    ],
  },
  compress100kb: {
    path: '/compress-image-under-100kb',
    title: 'Compress Image Under 100KB Online Free - No Watermark | ImageTrim',
    description:
      'Compress image under 100KB online free with no signup or watermark. Fast browser-based JPG & PNG reducer for online application forms.',
    keywords:
      'compress image under 100kb, reduce image size to 100kb, photo size reducer under 100kb, compress jpg to 100kb',
    canonical: `${SITE_URL}/compress-image-under-100kb`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Under 100KB Image Compressor',
    h1Prefix: 'Compress Image',
    h1Accent: 'Under 100KB',
    heroSubtitle:
      'Reduce JPG, PNG, and WebP photos cleanly under 100KB directly in your browser for job portals, college admissions, and web uploads.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Compress Image', item: '/compress-image' },
      { name: 'Compress Under 100KB', item: '/compress-image-under-100kb' },
    ],
  },
  compress50kb: {
    path: '/compress-image-to-50kb',
    title: 'Compress Image to 50KB Online Free - Passport & Exam Forms | ImageTrim',
    description:
      'Compress image to 50KB online free with no signup or watermark. Fast browser-based photo compressor for government exam & passport forms.',
    keywords:
      'compress image to 50kb, reduce photo size to 50kb, compress jpg under 50kb, exam form photo compressor',
    canonical: `${SITE_URL}/compress-image-to-50kb`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim 50KB Image Compressor',
    h1Prefix: 'Compress Image',
    h1Accent: 'to 50KB',
    heroSubtitle:
      'Shrink passport photos, signatures, and ID images cleanly under 50KB in seconds with no server upload and crisp facial clarity.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Compress Image', item: '/compress-image' },
      { name: 'Compress to 50KB', item: '/compress-image-to-50kb' },
    ],
  },
  resize: {
    path: '/resize-image',
    title: 'Resize Image Online Free - Pixels, Social Presets & Ratio | ImageTrim',
    description:
      'Free online image resizer with no signup or watermark. Fast browser-based pixel & aspect ratio photo scaling for social media and web.',
    keywords:
      'resize image online, crop and resize image online, free photo resizer, change image dimensions',
    canonical: `${SITE_URL}/resize-image`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Online Image Resizer',
    h1Prefix: 'Free Online',
    h1Accent: 'Image Resizer',
    heroSubtitle:
      'Resize JPG, PNG, and WebP photos to exact pixel dimensions, lock aspect ratios, or apply social media presets in your browser.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Resize Image', item: '/resize-image' },
    ],
  },
  crop: {
    path: '/crop-image',
    title: 'Crop Image Online Free - Custom Aspect Ratio Photo Cropper | ImageTrim',
    description:
      'Free online image cropper with no signup or watermark. Fast browser-based visual photo cropping for Instagram, YouTube, and custom ratios.',
    keywords:
      'crop image online, free photo cropper, crop and resize image online, aspect ratio image crop',
    canonical: `${SITE_URL}/crop-image`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Online Image Cropper',
    h1Prefix: 'Free Online',
    h1Accent: 'Image Cropper',
    heroSubtitle:
      'Visually crop photos to freehand frames or locked aspect ratios (1:1, 16:9, 4:3, 3:2) directly in your browser with instant download.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Resize Image', item: '/resize-image' },
      { name: 'Crop Image', item: '/crop-image' },
    ],
  },
  passport: {
    path: '/passport-size-photo-maker',
    title: 'Passport Size Photo Maker Online Free - 2x2 & 35x45mm | ImageTrim',
    description:
      'Free passport size photo maker with no signup or watermark. Fast browser-based tool to crop & resize 2x2 inch and 35x45mm photos at 300 DPI.',
    keywords:
      'passport size photo maker, 35x45mm photo converter, 2x2 inch passport photo online, visa photo resizer',
    canonical: `${SITE_URL}/passport-size-photo-maker`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Passport Size Photo Maker',
    h1Prefix: 'Passport Size',
    h1Accent: 'Photo Maker',
    heroSubtitle:
      'Create exact 35x45mm (India/UK/Schengen) and 2x2 inch (US/Visa) passport photos at crisp 300 DPI resolution with zero uploads.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Resize Image', item: '/resize-image' },
      { name: 'Passport Size Photo Maker', item: '/passport-size-photo-maker' },
    ],
  },
  removeBg: {
    path: '/remove-background',
    title: 'Remove Background From Image Free - AI Transparent PNG | ImageTrim',
    description:
      'Free AI background remover online with no signup or watermark. Fast browser-based cutout tool for transparent PNGs, products & photos.',
    keywords:
      'remove background, free background remover, transparent background maker, ai cutout online',
    canonical: `${SITE_URL}/remove-background`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim AI Background Remover',
    h1Prefix: 'Remove',
    h1Accent: 'Background',
    heroSubtitle:
      'Cut subjects out cleanly and save a transparent PNG or white backdrop right on your device, with nothing uploaded.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Remove Background', item: '/remove-background' },
    ],
  },
  convert: {
    path: '/image-converter',
    title: 'Free Online Image Converter - JPG, PNG, WebP, AVIF & SVG | ImageTrim',
    description:
      'Free online image converter with no signup or watermark. Fast browser-based JPG, PNG, WebP, AVIF, BMP & SVG conversion in milliseconds.',
    keywords:
      'convert JPG PNG WebP, free online image converter, image format converter, jpg png webp avif converter',
    canonical: `${SITE_URL}/image-converter`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Online Image Converter',
    h1Prefix: 'Free Online Image',
    h1Accent: 'Converter',
    heroSubtitle:
      'Convert between JPG, PNG, WebP, AVIF, PDF, SVG, BMP, and TIFF in full fidelity without uploading files to any server.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Image Converter', item: '/image-converter' },
    ],
  },
  jpgToWebp: {
    path: '/jpg-to-webp-converter',
    title: 'JPG to WebP Converter Online Free - Fast Web Compression | ImageTrim',
    description:
      'Free JPG to WebP converter online with no signup or watermark. Fast browser-based conversion for smaller, crisp Core Web Vitals images.',
    keywords:
      'jpg to webp converter, convert jpg to webp free, jpeg to webp online, webp optimizer',
    canonical: `${SITE_URL}/jpg-to-webp-converter`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim JPG to WebP Converter',
    h1Prefix: 'JPG to WebP',
    h1Accent: 'Converter',
    heroSubtitle:
      'Convert heavy JPG photos into lightweight next-gen WebP files with adjustable quality and instant browser-side preview.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Image Converter', item: '/image-converter' },
      { name: 'JPG to WebP', item: '/jpg-to-webp-converter' },
    ],
  },
  pngToJpg: {
    path: '/png-to-jpg-converter',
    title: 'PNG to JPG Converter Online Free - Fast Browser Tool | ImageTrim',
    description:
      'Free PNG to JPG converter online with no signup or watermark. Fast browser-based PNG transparency flattening and file size reduction.',
    keywords:
      'png to jpg converter, convert png to jpg free, png to jpeg online, reduce png size to jpg',
    canonical: `${SITE_URL}/png-to-jpg-converter`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim PNG to JPG Converter',
    h1Prefix: 'PNG to JPG',
    h1Accent: 'Converter',
    heroSubtitle:
      'Convert PNG images and screenshots into compact, universally compatible JPG files with automatic clean white background flattening.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Image Converter', item: '/image-converter' },
      { name: 'PNG to JPG', item: '/png-to-jpg-converter' },
    ],
  },
  pdf: {
    path: '/image-to-pdf',
    title: 'Image to PDF & PDF Compressor Online Free - Merge & Split | ImageTrim',
    description:
      'Free Image to PDF & PDF compressor with no signup or watermark. Fast browser-based converter to merge, split, compress, and extract PDFs.',
    keywords:
      'image to pdf, compress pdf online, jpg to pdf converter, merge split pdf free',
    canonical: `${SITE_URL}/image-to-pdf`,
    toolCategory: 'UtilitiesApplication',
    toolName: 'ImageTrim Image to PDF & PDF Power Suite',
    h1Prefix: 'Image to PDF &',
    h1Accent: 'PDF Power Suite',
    heroSubtitle:
      'Convert multiple images to PDF, compress PDF file size with custom reduction targets, extract pages as JPG/PNG, merge, and split documents privately.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Image to PDF & PDF Suite', item: '/image-to-pdf' },
    ],
  },
  dpi: {
    path: '/change-image-dpi',
    title: 'Change Image DPI Online Free - 200, 300 & 600 DPI Tool | ImageTrim',
    description:
      'Free online DPI converter with no signup or watermark. Fast browser-based tool to convert images to 200, 300, or 600 DPI for crisp print.',
    keywords:
      'change image dpi, convert image to 300 dpi, check image dpi online, 600 dpi converter',
    canonical: `${SITE_URL}/change-image-dpi`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Image DPI Converter & Enhancer',
    h1Prefix: 'Change Image',
    h1Accent: 'DPI & Quality',
    heroSubtitle:
      'Inspect existing DPI metadata, embed 200, 300, or 600 DPI print headers, enhance sharpness, and upscale images locally in your browser.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Change Image DPI', item: '/change-image-dpi' },
    ],
  },
  watermark: {
    path: '/watermark-image',
    title: 'Watermark Image Online Free - Custom Text & Tile Overlay | ImageTrim',
    description:
      'Free online image watermark tool with no signup or watermark branding. Fast browser-based custom text & tiled overlays for photo protection.',
    keywords:
      'watermark image online, add text watermark to photo, tiled watermark maker, copyright photo online',
    canonical: `${SITE_URL}/watermark-image`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Watermark Studio',
    h1Prefix: 'Watermark',
    h1Accent: 'Image Studio',
    heroSubtitle:
      'Add custom text watermarks with 9-point placement or diagonal tiled overlays to protect photos directly inside your browser.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Watermark Image', item: '/watermark-image' },
    ],
  },
  rotate: {
    path: '/rotate-image',
    title: 'Rotate & Flip Image Online Free - 90°, 180° & Mirror | ImageTrim',
    description:
      'Free online image rotator & flipper with no signup or watermark. Fast browser-based 90°, 180°, 270° rotation and lossless photo mirroring.',
    keywords:
      'rotate image online, flip image horizontally, mirror photo vertically, rotate jpg 90 degrees',
    canonical: `${SITE_URL}/rotate-image`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Rotate & Flip Studio',
    h1Prefix: 'Rotate & Flip',
    h1Accent: 'Image Online',
    heroSubtitle:
      'Rotate images 90°, 180°, or 270° and mirror horizontally or vertically in one click directly in your browser.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Rotate Image', item: '/rotate-image' },
    ],
  },
  base64: {
    path: '/image-to-base64',
    title: 'Image to Base64 Converter & Decoder Free - Data URI Tool | ImageTrim',
    description:
      'Free Image to Base64 encoder & decoder with no signup or watermark. Fast browser-based Data URI generator for HTML, CSS, and React code.',
    keywords:
      'image to base64, base64 to image decoder, data uri generator, convert image to base64 string',
    canonical: `${SITE_URL}/image-to-base64`,
    toolCategory: 'DeveloperApplication',
    toolName: 'ImageTrim Image to Base64 Tool',
    h1Prefix: 'Image to Base64',
    h1Accent: 'Encoder & Decoder',
    heroSubtitle:
      'Convert images into copy-ready Base64 Data URI strings for HTML/CSS or decode Base64 strings back into downloadable image files.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Image to Base64', item: '/image-to-base64' },
    ],
  },
  bulk: {
    path: '/bulk-image-converter',
    title: 'Bulk Image Converter Online Free - Up to 50 Images to ZIP | ImageTrim',
    description:
      'Free bulk image converter with no signup or watermark. Fast browser-based batch tool to convert & compress up to 50 photos into a ZIP file.',
    keywords:
      'bulk image converter, batch convert jpg png webp, convert multiple images to zip, batch photo processor',
    canonical: `${SITE_URL}/bulk-image-converter`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Bulk Image Converter',
    h1Prefix: 'Bulk Image',
    h1Accent: 'Converter',
    heroSubtitle:
      'Convert and compress up to 50 images simultaneously in your browser and download everything in a single ZIP archive.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Bulk Image Converter', item: '/bulk-image-converter' },
    ],
  },
  workYourWay: {
    path: '/work-your-way',
    title: 'ImageTrim Workflows - PDF Document, Mobile & Batch Tools | ImageTrim',
    description:
      'Free browser-based image workflows with no signup or watermark. Fast tools for PDF documents, mobile touch editing, and batch ZIP tasks.',
    keywords:
      'browser image workflows, mobile photo utilities, batch developer image tools, pdf document tools',
    canonical: `${SITE_URL}/work-your-way`,
    toolCategory: 'MultimediaApplication',
    toolName: 'ImageTrim Workflow Hub',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Work Your Way', item: '/work-your-way' },
    ],
  },
  privacyPolicy: {
    path: '/privacy-policy',
    title: 'Privacy Policy - Zero Server Uploads & Browser Privacy | ImageTrim',
    description:
      'Learn how ImageTrim processes images and PDFs 100% locally in your browser with zero file uploads, no account tracking, and zero watermarks.',
    keywords: 'imagetrim privacy policy, client-side image privacy, browser photo processing',
    canonical: `${SITE_URL}/privacy-policy`,
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Privacy Policy', item: '/privacy-policy' },
    ],
  },
  terms: {
    path: '/terms',
    title: 'Terms of Use - Free Personal & Commercial Access | ImageTrim',
    description:
      'Read the ImageTrim Terms of Use covering free browser-based image compression, conversion, DPI, PDF, and AI background removal tools.',
    keywords: 'imagetrim terms of use, free online image tool terms',
    canonical: `${SITE_URL}/terms`,
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Terms of Use', item: '/terms' },
    ],
  },
  about: {
    path: '/about',
    title: 'About ImageTrim - 12 Free Privacy-First Browser Image Tools',
    description:
      'Discover how ImageTrim delivers 12 free, fast, on-device image and PDF tools in your browser with zero signups, zero watermarks, and total privacy.',
    keywords: 'about imagetrim, browser image tools, privacy-first image editor',
    canonical: `${SITE_URL}/about`,
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'About ImageTrim', item: '/about' },
    ],
  },
  contact: {
    path: '/contact',
    title: 'Contact ImageTrim Support - Bug Reports & Feature Requests',
    description:
      'Reach ImageTrim support for bug reports, browser compatibility questions, or new image and PDF tool feature suggestions.',
    keywords: 'contact imagetrim, image tool support, report bug imagetrim',
    canonical: `${SITE_URL}/contact`,
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Contact', item: '/contact' },
    ],
  },
  compress20kb: {
    path: '/compress-image-to-20kb',
    title: 'Compress Image to 20KB Online Free - No Signup | ImageTrim',
    description:
      'Free online 20KB image and signature compressor, fast browser-based with no signup and no watermark. Built for SSC, UPSC, and government portal uploads.',
    keywords: 'compress image to 20kb, reduce signature to 20kb, 20kb jpg compressor online',
    canonical: `${SITE_URL}/compress-image-to-20kb`,
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Compress Image to 20KB', item: '/compress-image-to-20kb' },
    ],
  },
  sscPhoto: {
    path: '/ssc-photo-and-signature-resize',
    title: 'SSC Photo & Signature Resize (20-50KB, 10-20KB) | ImageTrim',
    description:
      'Free SSC photo and signature resizer, fast browser-based with no signup and no watermark. Resize 3.5x4.5cm photos and 4.0x2.0cm signatures at 300 DPI.',
    keywords: 'ssc photo resize, ssc signature size 10kb to 20kb, ssc cgl photo resizer 3.5x4.5cm',
    canonical: `${SITE_URL}/ssc-photo-and-signature-resize`,
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'SSC Photo & Signature Resize', item: '/ssc-photo-and-signature-resize' },
    ],
  },
  upscPhoto: {
    path: '/upsc-photo-resize',
    title: 'UPSC Photo & Signature Resize Online (350x350, 20-300KB) | ImageTrim',
    description:
      'Free UPSC photo and signature resizer, fast browser-based with no signup and no watermark. Format UPSC OTR, CSE, NDA, and CDS photos accurately.',
    keywords: 'upsc photo resize, upsc otr photo size converter, upsc signature resizer 20kb to 300kb',
    canonical: `${SITE_URL}/upsc-photo-resize`,
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'UPSC Photo Resize', item: '/upsc-photo-resize' },
    ],
  },
  panCardPhoto: {
    path: '/pan-card-photo-signature-resize',
    title: 'PAN Card Photo & Signature Resize (NSDL & UTIITSL) | ImageTrim',
    description:
      'Free NSDL and UTIITSL PAN card photo resizer, fast browser-based with no signup and no watermark. Create 213x213 px 300 DPI photos under 50KB.',
    keywords: 'pan card photo resize, nsdl photo 213x213 300 dpi, utiitsl pan signature resize',
    canonical: `${SITE_URL}/pan-card-photo-signature-resize`,
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'PAN Card Photo & Signature Resize', item: '/pan-card-photo-signature-resize' },
    ],
  },
  passportSheet: {
    path: '/passport-photo-4x6-print-sheet',
    title: 'Passport Photo 4x6 Print Sheet Maker Free (300 DPI) | ImageTrim',
    description:
      'Free 4x6 passport photo print sheet maker, fast browser-based with no signup and no watermark. Arrange 4, 6, or 8 copies at 300 DPI with cut guides.',
    keywords: 'passport photo 4x6 print sheet, 8 passport photos on 4x6 paper, 1200x1800 print sheet',
    canonical: `${SITE_URL}/passport-photo-4x6-print-sheet`,
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Passport Photo 4x6 Print Sheet', item: '/passport-photo-4x6-print-sheet' },
    ],
  },
  hindiCompress: {
    path: '/hindi/photo-ka-size-kam-kare',
    title: 'Photo Ka Size Kam Kare (20KB, 50KB, 100KB) Free Online | ImageTrim',
    description:
      'Photo ka size 20KB, 50KB ya 100KB me free kam kare bina signup aur watermark ke. SSC, UPSC, PAN card aur sabhi online forms ke liye fast browser tool.',
    keywords: 'photo ka size kam kare, photo ko 20kb 50kb 100kb kaise banaye, mb se kb image converter',
    canonical: `${SITE_URL}/hindi/photo-ka-size-kam-kare`,
    lang: 'hi',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Photo Ka Size Kam Kare', item: '/hindi/photo-ka-size-kam-kare' },
    ],
  },
};
