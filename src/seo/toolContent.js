/**
 * Query Fan-Out Educational Content for AEO (Answer Engine Optimization) & GEO (Generative Engine Optimization)
 * Includes concise directSummary (40-55 words), 3-step howToSteps for HowTo schema, structured tables,
 * authoritative citations, expanded 45-60 word FAQs, and Hub-and-Spoke next-step internal links.
 */

export const TOOL_CONTENT = {
  compress: {
    heading: 'How Browser Image Compression Works',
    directSummary:
      'To compress JPG, PNG, or WebP images online without server uploads, drop your files into ImageTrim, choose a KB preset or custom size target, and download clean files directly from browser memory in seconds with no signup, no account limits, and zero watermarks added.',
    howToSteps: [
      {
        name: 'Upload or paste your images',
        text: 'Select one or multiple JPG, PNG, WebP, or HEIC images from your phone or computer, or press Ctrl+V / Cmd+V to paste directly from clipboard.',
      },
      {
        name: 'Pick a KB target or quality slider',
        text: 'Choose a preset such as 20KB, 50KB, 100KB, or 200KB, or drag the visual quality slider while watching the real-time size estimate update.',
      },
      {
        name: 'Download compressed image or ZIP',
        text: 'Save the smaller image locally onto your device, or export all compressed files together inside one organized ZIP archive.',
      },
    ],
    subUseCases: [
      {
        title: 'Target Size vs. Quality Slider',
        body: 'Target Size mode automatically tunes compression quality and proportional pixel dimensions until your file drops cleanly below 20KB, 50KB, 100KB, or any custom KB ceiling. Quality Slider mode preserves original pixels while adjusting quantization from 5% to 100%.',
      },
      {
        title: 'Picking JPG, WebP, or PNG',
        body: 'Choose JPG or WebP for camera photos and scanned ID proofs where smallest KB matters most. Keep PNG when compressing graphics, signatures, or logos that require crisp text edges or alpha transparency.',
      },
      {
        title: 'Private on Your Device',
        body: 'All compression math executes inside your browser Canvas and WebAssembly memory, keeping Aadhaar cards, mark sheets, passport photos, and personal images strictly off remote servers.',
      },
    ],
    comparisonTable: {
      title: 'Quick Compression Target Guide',
      headers: ['Target File Size', 'Best Output Format', 'Recommended Use Case', 'Expected Quality'],
      rows: [
        ['10 KB to 20 KB', 'JPG', 'SSC / UPSC signature scans & thumb impressions', 'Clean dark strokes'],
        ['20 KB to 50 KB', 'JPG / WebP', 'Government exam forms, passport uploads, PAN cards', 'Sharp ID clarity'],
        ['Under 100 KB', 'JPG / WebP', 'Job portals, college admission forms, web avatars', 'Crisp web & form detail'],
        ['200 KB to 500 KB', 'JPG / WebP', 'Blog hero banners, e-commerce product listings', 'High visual detail'],
      ],
    },
    faqs: [
      {
        q: 'How do I make an image smaller without making it look blurry?',
        a: 'Set your output format to JPG or WebP around 75% to 85% quality, or enter a realistic Target Size in KB. ImageTrim optimizes file bytes first before gently reducing oversized megapixel dimensions, preserving sharp facial edges and readable document text for portal validation.',
      },
      {
        q: 'Does ImageTrim add watermarks or require signing up first?',
        a: 'No, ImageTrim never stamps watermarks on your saved images and never asks for an email address or account registration. Every compression tool runs free right inside your mobile or desktop browser tab with unlimited daily usage.',
      },
      {
        q: 'Are my photos or documents uploaded anywhere when I compress them?',
        a: 'No, your photos never leave your device at any point during upload or compression. All pixel decoding, resizing, and JPEG/WebP encoding runs locally inside your own browser memory so sensitive documents stay completely private.',
      },
      {
        q: 'What happens if my already-small PNG gets larger during compression?',
        a: 'If a compressed output turns out larger than your original file, ImageTrim automatically alerts you and defaults the download button back to your smaller original file. You never accidentally save a bloated image after running compression.',
      },
    ],
    nextSteps: [
      { title: 'Compress to 20KB', desc: 'Hit strict 10-20KB signature and exam limits.', to: '/compress-image-to-20kb', cta: 'Compress image to 20KB' },
      { title: 'Compress to 50KB', desc: 'Shrink ID photos & passport files under 50KB.', to: '/compress-image-to-50kb', cta: 'Compress photo to 50KB' },
      { title: 'Compress Under 100KB', desc: 'Meet 100KB application and form caps cleanly.', to: '/compress-image-under-100kb', cta: 'Compress image under 100KB' },
      { title: 'Hindi Tool (हिंदी)', desc: 'Photo ka size kam kare in easy Hindi labels.', to: '/hindi/photo-ka-size-kam-kare', cta: 'Photo Size Kam Kare' },
    ],
  },

  compress100kb: {
    heading: 'How to Compress an Image Under 100KB Online',
    directSummary:
      'To compress an image under 100KB online for free, upload your JPG, PNG, or WebP file with the 100KB limit pre-selected. ImageTrim balances JPEG quantization and scaling locally in your browser to produce sharp, portal-ready photos with zero uploads or watermarks.',
    howToSteps: [
      {
        name: 'Drop your image file',
        text: 'Click to browse or drag and drop your large smartphone or DSLR photo into the workspace.',
      },
      {
        name: 'Review the 100KB auto-fit preview',
        text: 'ImageTrim automatically targets strictly under 100KB while showing live estimated KB and side-by-side preview clarity.',
      },
      {
        name: 'Download portal-ready image',
        text: 'Click Download Image to save a watermark-free file guaranteed to stay under 100KB.',
      },
    ],
    subUseCases: [
      {
        title: 'Meeting Online Application & Job Portal Limits',
        body: 'University admission sites, scholarship forms, and HR portals often block uploads above 100KB. Locking the target ceiling to 100KB guarantees your file clears portal size checks on the first upload attempt.',
      },
      {
        title: 'Best Format for Sub-100KB Quality',
        body: 'Select JPG or WebP whenever compressing multi-megapixel photos below 100KB. Lossless PNG images preserve every pixel verbatim and usually remain heavier unless scaled down cleanly.',
      },
      {
        title: 'Preserve Sharp Text on Mark Sheets and IDs',
        body: 'Combining smart byte targeting with JPG export preserves black ink readability on scanned certificates, Aadhaar scans, and application forms well below 100KB.',
      },
    ],
    comparisonTable: {
      title: '100KB Compression Workflow Benchmarks',
      headers: ['Original File Size', 'Output Format', 'Target Limit', 'Typical Visual Result'],
      rows: [
        ['3 MB Smartphone Photo', 'JPG', 'Under 100 KB', 'Clear portrait framing with smooth skin tone and clean edges'],
        ['1.5 MB Scanned Document', 'JPG', 'Under 100 KB', 'Sharp readable printed text, ready for verification'],
        ['800 KB PNG Screenshot', 'JPG / WebP', 'Under 100 KB', 'Crisp UI lines and compact byte weight'],
      ],
    },
    faqs: [
      {
        q: 'Will my compressed image definitely be under 100KB?',
        a: 'Yes, Target Size mode uses an adaptive binary-search compression loop and proportional pixel scaling until the generated file size measures strictly at or below 100KB. You can verify the exact output KB in the preview bar before clicking Download.',
      },
      {
        q: 'Why does a transparent PNG stay large when compressed?',
        a: 'PNG uses lossless compression, which preserves exact pixel patterns rather than discarding tiny color details. Switching Output Format to JPG or WebP lets ImageTrim apply perceptual compression so high-resolution photos easily drop below 100KB.',
      },
      {
        q: 'Is there any signup, watermark, or daily file cap here?',
        a: 'No signup, watermark, or daily cap applies on ImageTrim because every file processes directly in your browser. You can compress as many form photos, certificates, and web banners under 100KB as you need completely free.',
      },
    ],
    nextSteps: [
      { title: 'Compress to 50KB', desc: 'Need an even tighter 50KB exam or ID file?', to: '/compress-image-to-50kb', cta: 'Compress image to 50KB' },
      { title: 'Compress to 20KB', desc: 'Hit strict 20KB signature or thumbnail caps.', to: '/compress-image-to-20kb', cta: 'Compress image to 20KB' },
      { title: 'Passport Photo Maker', desc: 'Format exact 35x45mm or 2x2 inch dimensions.', to: '/passport-size-photo-maker', cta: 'Create passport size photo' },
      { title: 'Change Image DPI', desc: 'Set 200 or 300 DPI print metadata.', to: '/change-image-dpi', cta: 'Change image DPI to 300' },
    ],
  },

  compress50kb: {
    heading: 'How to Compress an Image to 50KB for Forms & Signatures',
    directSummary:
      'To reduce a passport photo or scanned document under 50KB online, upload it to ImageTrim with the 50KB preset pre-selected. Everything runs locally in your browser without server uploads, producing crisp, watermark-free JPG files ideal for exam and passport portals.',
    howToSteps: [
      {
        name: 'Upload passport photo or signature',
        text: 'Select your portrait photo or scan from mobile gallery, desktop folder, or clipboard paste.',
      },
      {
        name: 'Check 50KB target compression',
        text: 'The pre-selected 50KB preset tunes quality and proportional scaling while letting you preview facial clarity.',
      },
      {
        name: 'Save watermark-free JPG',
        text: 'Download your form-ready file cleanly and verify it sits comfortably below 50KB.',
      },
    ],
    subUseCases: [
      {
        title: 'Government Exam, SSC, UPSC & Passport Portals',
        body: 'Indian and international application portals commonly enforce a strict 20KB to 50KB limit for applicant photos. The 50KB ceiling guarantees fast first-pass portal acceptance without blurry facial artifacts.',
      },
      {
        title: 'Crop to Passport Ratio Before 50KB Compression',
        body: 'Trimming empty wall or background space before compressing dedicates more of your 50KB byte budget to your face and shoulders for sharper clarity.',
      },
      {
        title: 'Privacy for Aadhaar, PAN & Signature Scans',
        body: 'Because ImageTrim runs zero backend uploads, confidential ID proofs and handwritten signatures remain solely inside your browser session.',
      },
    ],
    comparisonTable: {
      title: '50KB Portal Photo & Signature Guidelines',
      headers: ['Document Type', 'Recommended Dimensions', 'Target Size', 'Format'],
      rows: [
        ['Passport / Exam Photo', '35×45 mm or 413×531 px', '20 KB to 50 KB', 'JPG'],
        ['Candidate Signature', '140×60 px to 300×120 px', '10 KB to 20 KB', 'JPG'],
        ['Thumb Impression / ID', '300×300 px', 'Under 50 KB', 'JPG'],
      ],
    },
    faqs: [
      {
        q: 'How do I compress a passport photo between 20KB and 50KB?',
        a: 'Use the pre-selected 50 KB preset for an under-50KB output, or type 40 into Custom Target Size so your exported JPG sits reliably between 20KB and 50KB. Keeping the output format as JPG ensures portals accept the file immediately.',
      },
      {
        q: 'Which image format should I export for 50KB portal uploads?',
        a: 'Always choose JPG when uploading candidate photographs and signatures under 50KB. Virtually every government exam, scholarship, and KYC form requires the .jpg extension and delivers much higher clarity per KB than PNG.',
      },
      {
        q: 'Are my passport photo and handwritten signature kept private?',
        a: 'Yes, all resizing and compression executes strictly on your own device without transmitting your files over the internet. Once you close your browser tab, zero copies exist anywhere else.',
      },
    ],
    nextSteps: [
      { title: 'Compress to 20KB', desc: 'Target strict 10-20KB signature upload limits.', to: '/compress-image-to-20kb', cta: 'Compress signature to 20KB' },
      { title: 'SSC Photo & Signature', desc: 'Pre-sized 3.5x4.5cm & 4x2cm SSC presets.', to: '/ssc-photo-and-signature-resize', cta: 'Open SSC Photo Resizer' },
      { title: 'PAN Card Photo Tool', desc: 'NSDL/UTIITSL 213x213 px 300 DPI resize.', to: '/pan-card-photo-signature-resize', cta: 'Resize PAN Card Photo' },
      { title: 'Passport Photo Maker', desc: 'Set exact 35x45mm or 2x2 inch dimensions.', to: '/passport-size-photo-maker', cta: 'Make passport size photo' },
    ],
  },

  compress20kb: {
    heading: 'How to Compress an Image or Signature to 20KB Online',
    directSummary:
      'To compress a signature or small exam photo under 20KB online for free, drop your scan into ImageTrim with the 20KB target pre-selected. Your browser optimizes clarity and byte size locally on-device with no uploads, no signup, and no watermarks.',
    howToSteps: [
      {
        name: 'Upload photo or signature scan',
        text: 'Load a cropped signature on white paper or a portrait photo directly from your device.',
      },
      {
        name: 'Confirm 20KB target settings',
        text: 'ImageTrim targets 20KB automatically in JPG format to maximize contrast and legibility under strict byte limits.',
      },
      {
        name: 'Download clean 20KB file',
        text: 'Save the compressed image and inspect the exact output KB before uploading to SSC, UPSC, or PAN portals.',
      },
    ],
    subUseCases: [
      {
        title: 'SSC, UPSC, IBPS & PAN Signature Caps (10KB to 20KB)',
        body: 'Indian competitive exam forms routinely reject signatures larger than 20KB. Compressing right below 20KB keeps black or blue pen strokes crisp against a clean white background.',
      },
      {
        title: 'Avoiding Over-Pixelated Thumbnails',
        body: 'If your original phone camera photo is 12 megapixels, crop close around the face or signature margins first so every kilobyte inside 20KB captures clear subject detail.',
      },
    ],
    comparisonTable: {
      title: '20KB Portal Requirements at a Glance',
      headers: ['Portal / Document', 'Dimension Spec', 'Required Size', 'Best Format'],
      rows: [
        ['SSC Signature', '4.0 × 2.0 cm (472 × 236 px)', '10 KB to 20 KB', 'JPG'],
        ['UPSC Signature / Photo Min', '350 × 350 px to 1000 × 1000 px', '20 KB to 300 KB', 'JPG'],
        ['PAN Card Signature (NSDL)', '2.0 × 4.5 cm (200 DPI)', 'Under 50 KB', 'JPG'],
      ],
    },
    faqs: [
      {
        q: 'How do I compress my signature between 10KB and 20KB cleanly?',
        a: 'Crop tightly around your ink signature first so no empty table space remains, then upload it here with the 20KB target enabled. Typing 16 into Custom Target Size helps keep your JPG reliably between 10KB and 20KB.',
      },
      {
        q: 'Why does a 20KB image sometimes look too blurry from a raw camera photo?',
        a: 'A 12MP phone camera file holds millions of pixels that must shrink dramatically to fit inside 20KB. Cropping excess background and choosing JPG output keeps the subject sharp while hitting strict exam portal limits.',
      },
      {
        q: 'Is it safe to compress signatures and ID photos on ImageTrim?',
        a: 'Yes, ImageTrim performs every resizing and compression calculation locally inside your browser tab. Your handwritten signature never leaves your phone or laptop and is never stored on any remote server.',
      },
    ],
    nextSteps: [
      { title: 'SSC Photo & Signature', desc: 'Auto-crop to 3.5x4.5cm photo & 4x2cm signature.', to: '/ssc-photo-and-signature-resize', cta: 'Open SSC Resizer' },
      { title: 'Compress to 50KB', desc: 'Need 20-50KB instead for candidate photos?', to: '/compress-image-to-50kb', cta: 'Compress photo to 50KB' },
      { title: 'Crop Margins First', desc: 'Trim extra white paper around signatures.', to: '/crop-image', cta: 'Crop signature tightly' },
      { title: 'Hindi Tool (हिंदी)', desc: 'Photo ka size kam kare Hindi mein.', to: '/hindi/photo-ka-size-kam-kare', cta: 'Open Hindi Compressor' },
    ],
  },

  resize: {
    heading: 'How Online Image Resizing & Visual Cropping Works',
    directSummary:
      'To resize or crop images to exact pixel dimensions online, upload your picture, choose a pixel width/height, percentage scale, or visual aspect ratio preset, and download cleanly from your browser with zero distortion, zero signup, and complete on-device privacy.',
    howToSteps: [
      {
        name: 'Upload or paste your photo',
        text: 'Load one photo or multiple images together (JPG, PNG, WebP, or HEIC) right inside your browser.',
      },
      {
        name: 'Choose Pixels, Percentage, or Presets',
        text: 'Scale by 25%-200%, lock aspect ratio for custom pixels, or switch to Cover Crop mode to prevent stretching.',
      },
      {
        name: 'Download single image or batch ZIP',
        text: 'Export your resized asset immediately with optional target KB limits or download multiple resized images in one ZIP.',
      },
    ],
    subUseCases: [
      {
        title: 'Pixel-Exact Scaling vs. Percentage Scaling',
        body: 'Enter custom width and height for strict portal forms, switch to Percentage mode (25%, 50%, 75%) for fast proportional shrinking, or use Cover Crop framing to fit unequal aspect ratios without squashing.',
      },
      {
        title: 'Single & Batch Image Resizing',
        body: 'Drop multiple product photos or screenshots together to resize an entire batch cleanly into a single organized ZIP archive without duplicate filename overwrites.',
      },
      {
        title: 'When to Crop Before Resizing',
        body: 'If your source photo is 16:9 landscape and you need a 1:1 square avatar, frame with Cover Crop or Visual Crop first so faces and products stay undistorted.',
      },
    ],
    comparisonTable: {
      title: 'Standard Web & Social Image Dimensions',
      headers: ['Platform / Preset', 'Dimensions (px)', 'Aspect Ratio', 'Recommended Format'],
      rows: [
        ['Instagram Square Post', '1080 × 1080', '1:1', 'JPG / PNG'],
        ['Instagram Story / Reels', '1080 × 1920', '9:16', 'JPG / PNG'],
        ['YouTube Thumbnail / HD', '1280 × 720', '16:9', 'JPG / WebP'],
        ['Full HD Banner / 4K', '1920 × 1080 / 3840 × 2160', '16:9', 'WebP / JPG'],
        ['Passport Photo (300 DPI)', '413 × 531 / 600 × 600', '35:45 / 1:1', 'JPG'],
      ],
    },
    faqs: [
      {
        q: 'Does resizing an image also reduce its file size in KB?',
        a: 'Yes, reducing an image from 4000px down to 1080px eliminates millions of pixels, which shrinks the final JPG or WebP file dramatically. You can also set an optional Max KB limit inside the drawer to hit an exact upload cap simultaneously.',
      },
      {
        q: 'How do I prevent my portrait from looking stretched when resizing?',
        a: 'Keep Lock Aspect Ratio enabled for proportional scaling, or select Cover Crop (No Stretch) when switching to a fixed preset like 1080x1080 or 413x531. Cover Crop scales cleanly and lets you drag the framing without distorting faces.',
      },
      {
        q: 'Can I resize PNG images without losing transparent backgrounds?',
        a: 'Yes, choose PNG or WEBP under Output Format in the settings panel to retain the full alpha transparency channel after resizing logos, icons, or cutouts.',
      },
    ],
    nextSteps: [
      { title: 'Visual Crop Tool', desc: 'Cut out borders and frame exact aspect ratios.', to: '/crop-image', cta: 'Crop image online' },
      { title: 'Passport Photo Maker', desc: 'Exact 35x45mm & 2x2 inch dimensions at 300 DPI.', to: '/passport-size-photo-maker', cta: 'Open Passport Photo Maker' },
      { title: 'Compress Image', desc: 'Reduce KB size after resizing pixels.', to: '/compress-image', cta: 'Compress resized image' },
      { title: '4×6 Print Sheet', desc: 'Place multiple passport photos onto 4x6 paper.', to: '/passport-photo-4x6-print-sheet', cta: 'Create 4x6 Print Sheet' },
    ],
  },

  crop: {
    heading: 'How Online Image Cropping Works in Your Browser',
    directSummary:
      'To crop a photo cleanly online without software installation, drag the interactive crop frame directly over your image, lock 1:1 square, 16:9, 4:3, or freehand proportions, and export full-clarity pixels right from your browser with zero watermarks.',
    howToSteps: [
      {
        name: 'Upload or paste the image to crop',
        text: 'Select a screenshot, portrait, or document photo from your device or paste directly from your clipboard.',
      },
      {
        name: 'Select an aspect ratio & drag corners',
        text: 'Pick Freehand, 1:1 Square, 16:9, 4:3, or 3:2 and adjust the four corner handles until your subject is framed cleanly.',
      },
      {
        name: 'Download exact cropped pixels',
        text: 'Click Download Cropped Image to save the exact source resolution inside your crop rectangle.',
      },
    ],
    subUseCases: [
      {
        title: 'True 1:1 Square & Aspect Ratio Locking',
        body: 'Lock the crop box to an exact 1:1 square in source image pixels for avatars and UPSC photos, 16:9 for YouTube thumbnails, or 4:3 and 3:2 for standard print ratios.',
      },
      {
        title: 'Freehand Trimming of Screenshots & Documents',
        body: 'Switch to Freehand mode to trim browser bars, messy desk edges, or wide margins from ID scans and application documents.',
      },
      {
        title: 'Zero Watermark, Native Pixel Canvas Crop',
        body: 'ImageTrim maps crop coordinates directly onto original source dimensions, preserving crisp lines without blurry scaling.',
      },
    ],
    comparisonTable: {
      title: 'Common Crop Aspect Ratios & Uses',
      headers: ['Aspect Ratio', 'Orientation', 'Best Used For'],
      rows: [
        ['Freehand', 'Any', 'Screenshots, documents, signature trims'],
        ['1:1', 'Square', 'Profile avatars, UPSC photos, product cards'],
        ['16:9', 'Landscape', 'YouTube thumbnails, hero banners, desktop wallpapers'],
        ['4:3 / 3:2', 'Standard', 'DSLR prints, presentations, photo frames'],
      ],
    },
    faqs: [
      {
        q: 'Does cropping an image reduce sharpness inside the kept region?',
        a: 'No, ImageTrim extracts the exact unscaled source pixels inside your crop box boundaries without applying unnecessary re-scaling. As long as your original photo is sharp inside the framed area, your cropped result remains crisp and clean.',
      },
      {
        q: 'How does the 1:1 Square aspect ratio work here?',
        a: 'Clicking the 1:1 Square preset calculates exact square boundaries in source image pixel coordinates so exported width equals exported height cleanly. Dragging any corner handle maintains equal proportions automatically.',
      },
      {
        q: 'How can I resize or compress an image after cropping it?',
        a: 'After downloading your cropped file, open Resize Image to set exact pixel dimensions or Compress Image to meet strict 20KB, 50KB, or 100KB form requirements.',
      },
    ],
    nextSteps: [
      { title: 'Resize Dimensions', desc: 'Scale exact pixel width and height after cropping.', to: '/resize-image', cta: 'Resize image dimensions' },
      { title: 'Passport Photo Maker', desc: 'Crop & size 35x45mm or 2x2 inch ID photos.', to: '/passport-size-photo-maker', cta: 'Make passport size photo' },
      { title: 'Compress to 50KB', desc: 'Hit strict 50KB upload limits after cropping.', to: '/compress-image-to-50kb', cta: 'Compress cropped photo to 50KB' },
      { title: 'Remove Background', desc: 'Cut out the cropped subject automatically.', to: '/remove-background', cta: 'Remove background online' },
    ],
  },

  passport: {
    heading: 'How to Make a Passport Size Photo Online Free',
    directSummary:
      'To make a passport size photo online without stretching facial features, upload your portrait, pick India 35x45mm (413x531px), US 2x2" (600x600px), SSC, or PAN presets, drag and zoom inside the live cover frame, and download with embedded 300 DPI.',
    howToSteps: [
      {
        name: 'Upload portrait photo',
        text: 'Load any clear front-facing photo from your smartphone or desktop against a light or plain background.',
      },
      {
        name: 'Select country or exam preset',
        text: 'Choose India/UK/Schengen (413x531px), US 2x2" (600x600px), SSC, UPSC, or PAN, then drag and zoom without distortion.',
      },
      {
        name: 'Download 300 DPI passport JPG',
        text: 'Save your accurately proportioned 300 DPI JPG ready for online forms or printing onto a 4x6 sheet.',
      },
    ],
    subUseCases: [
      {
        title: 'Proportion-Safe Cover Crop & Drag Repositioning',
        body: 'Unlike naive resizers that squash portraits sideways, ImageTrim uses automatic cover-crop scaling (`Math.max`) with smooth touch/mouse drag and zoom controls so facial proportions never distort.',
      },
      {
        title: 'Clean White Background for Official Submissions',
        body: 'Taken a photo against a cluttered bedroom wall? Run your portrait through Remove Background with the Pure White swatch first, then frame it here.',
      },
      {
        title: 'Built-In Max KB & 300 DPI Print Metadata',
        body: 'Presets automatically embed 300 DPI JFIF headers and allow optional KB limits (such as 50KB or 20KB) so one export handles both print labs and strict government forms.',
      },
    ],
    comparisonTable: {
      title: 'Official Passport & Visa Photo Specifications (300 DPI)',
      headers: ['Country / Document', 'Physical Size', 'Pixel Size @ 300 DPI', 'Common File Limit'],
      rows: [
        ['India / UK / Schengen Passport', '35 × 45 mm', '413 × 531 px', '20 KB to 50 KB'],
        ['US Passport / DS-160 Visa', '2 × 2 inches (51 × 51 mm)', '600 × 600 px', 'Under 240 KB'],
        ['SSC Exam Photo', '3.5 × 4.5 cm', '413 × 531 px', '20 KB to 50 KB'],
        ['PAN Card (NSDL)', '2.5 × 3.5 cm (200 DPI)', '213 × 213 px / 197 × 276 px', 'Under 50 KB'],
      ],
    },
    faqs: [
      {
        q: 'What pixel dimensions equal 35x45mm at 300 DPI?',
        a: 'At standard 300 DPI studio density, a 35x45mm passport photo measures 413 pixels wide by 531 pixels high. ImageTrim calculates this automatically and embeds genuine 300 DPI JFIF metadata inside your exported JPG so portals and print labs verify it cleanly.',
      },
      {
        q: 'Will my face get stretched or squashed in Passport Photo Maker?',
        a: 'No, ImageTrim uses cover-crop framing by default rather than stretching pixels to fit a rectangle. You can drag the photo inside the passport box and slide the Zoom control so your head and shoulders stay centered in natural proportions.',
      },
      {
        q: 'How can I print multiple copies of my passport photo on 4x6 paper?',
        a: 'Once your 35x45mm photo is saved, open our Passport Photo 4x6 Print Sheet tool to arrange 4, 6, or 8 copies onto a single 300 DPI 4x6 inch printable JPG with optional cut lines.',
      },
    ],
    nextSteps: [
      { title: '4×6 Print Sheet', desc: 'Tile 4, 6, or 8 passport copies onto 4x6 paper.', to: '/passport-photo-4x6-print-sheet', cta: 'Make 4x6 Print Sheet' },
      { title: 'SSC Photo & Sign', desc: 'Dedicated presets for SSC photo & signature.', to: '/ssc-photo-and-signature-resize', cta: 'Open SSC Photo Tool' },
      { title: 'Remove Background', desc: 'Replace clutter with a clean white background.', to: '/remove-background', cta: 'Make white background' },
      { title: 'Compress to 50KB', desc: 'Fine-tune output file size below 50KB.', to: '/compress-image-to-50kb', cta: 'Compress photo to 50KB' },
    ],
  },

  sscPhoto: {
    heading: 'How to Resize SSC Photo & Signature Online',
    directSummary:
      'To prepare SSC CGL, CHSL, GD, or MTS photos and signatures online, pick the SSC Photo (413x531px, 50KB max) or SSC Signature (472x236px, 20KB max) preset, drag to center without squashing, and download 300 DPI JPGs right from your browser.',
    howToSteps: [
      {
        name: 'Upload photo or white-paper signature',
        text: 'Select your portrait photo or clear ink signature written on unruled white paper.',
      },
      {
        name: 'Pick SSC Photo or SSC Signature preset',
        text: 'Select SSC Photo (413x531px, <50KB) or SSC Signature (472x236px, <20KB) and drag or zoom inside the preview box.',
      },
      {
        name: 'Download SSC portal-ready JPG',
        text: 'Click Download Image to save a 300 DPI JPG ready for Staff Selection Commission registration forms.',
      },
    ],
    subUseCases: [
      {
        title: 'SSC Photo (3.5 × 4.5 cm) Between 20KB and 50KB',
        body: 'SSC OTR and exam applications require a recent front-facing photo sized 3.5cm × 4.5cm in JPG format between 20KB and 50KB without sunglasses or caps covering your face.',
      },
      {
        title: 'SSC Signature (4.0 × 2.0 cm) Between 10KB and 20KB',
        body: 'Signatures scanned sideways or cropped loosely often trigger SSC validation errors. Using the 472×236px preset with the 20KB ceiling formats horizontal box ratios and tight KB size in one step.',
      },
    ],
    comparisonTable: {
      title: 'Official SSC CGL / CHSL / GD Photo & Signature Rules',
      headers: ['Item', 'Physical Ratio', 'Pixel Preset @ 300 DPI', 'File Size & Format'],
      rows: [
        ['Candidate Photograph', '3.5 cm × 4.5 cm', '413 × 531 px', '20 KB to 50 KB (JPG)'],
        ['Candidate Signature', '4.0 cm × 2.0 cm', '472 × 236 px', '10 KB to 20 KB (JPG)'],
      ],
    },
    faqs: [
      {
        q: 'What are the exact dimensions for SSC photo and signature uploads?',
        a: 'SSC portals specify 3.5 cm width by 4.5 cm height (413x531 pixels at 300 DPI) for candidate photographs under 20KB to 50KB, and 4.0 cm width by 2.0 cm height (472x236 pixels) for signatures between 10KB and 20KB in JPG format.',
      },
      {
        q: 'Why does the SSC portal reject my signature photo?',
        a: 'Most rejections happen because the image exceeds 20KB, is saved as PNG instead of JPG, or has vertical portrait orientation instead of a horizontal 2:1 landscape rectangle. Selecting the SSC Signature preset fixes all three automatically.',
      },
      {
        q: 'Do my SSC form photos stay private on my device?',
        a: 'Yes, ImageTrim performs all cropping, resizing, and KB compression completely inside your own browser without uploading your face or signature to any server.',
      },
    ],
    nextSteps: [
      { title: 'Compress to 20KB', desc: 'Fine-tune SSC signatures strictly between 10-20KB.', to: '/compress-image-to-20kb', cta: 'Compress signature to 20KB' },
      { title: 'UPSC Photo Resize', desc: 'Need square 350x350 UPSC OTR specs instead?', to: '/upsc-photo-resize', cta: 'Open UPSC Photo Resizer' },
      { title: 'Remove Background', desc: 'Switch busy walls to clean white backdrops.', to: '/remove-background', cta: 'Make white background' },
      { title: '4×6 Print Sheet', desc: 'Print extra passport photos for admit cards.', to: '/passport-photo-4x6-print-sheet', cta: 'Create 4x6 Print Sheet' },
    ],
  },

  upscPhoto: {
    heading: 'How to Resize UPSC CSE / NDA / CDS Photo & Signature',
    directSummary:
      'To resize your UPSC OTR, CSE, NDA, or CDS photo and signature online, upload your image, pick the square 350x350px to 1000x1000px UPSC preset (or 550x550px recommended), adjust framing without stretching, and export under 20KB to 300KB locally.',
    howToSteps: [
      {
        name: 'Upload portrait or black-ink signature',
        text: 'Drop your clear photograph or black-ink white-paper signature into the studio.',
      },
      {
        name: 'Apply UPSC 1:1 square preset',
        text: 'Select UPSC Photo or UPSC Signature (defaults to 550x550 px between 350px and 1000px limits with 200KB cap).',
      },
      {
        name: 'Export compliant JPG file',
        text: 'Download your square JPG directly and verify both pixel count and KB size fit UPSC OTR requirements.',
      },
    ],
    subUseCases: [
      {
        title: 'Understanding UPSC Pixel Limits (Minimum 350px, Maximum 1000px)',
        body: 'UPSC OTR validates that width and height both sit cleanly between 350px and 1000px in a 1:1 square aspect ratio while staying above 20KB and below 300KB.',
      },
      {
        title: 'UPSC PDF Identity Document Preparation',
        body: 'Need to upload your Aadhaar, Voter ID, or Driving License as a compact PDF under 300KB alongside your photo? Use ImageTrim PDF Suite immediately afterward.',
      },
    ],
    comparisonTable: {
      title: 'UPSC OTR / CSE / NDA / CDS Upload Standards',
      headers: ['Document', 'Recommended Pixels', 'Accepted Range', 'File Size Limit'],
      rows: [
        ['UPSC Candidate Photo', '550 × 550 px (1:1)', '350×350 to 1000×1000 px', '20 KB to 300 KB (JPG)'],
        ['UPSC Candidate Signature', '550 × 550 px (1:1)', '350×350 to 1000×1000 px', '20 KB to 300 KB (JPG)'],
      ],
    },
    faqs: [
      {
        q: 'Why does UPSC specify 350x350 to 1000x1000 pixels in square aspect ratio?',
        a: 'UPSC One Time Registration (OTR) automatically checks pixel dimensions so low-resolution blurry faces below 350px and huge camera photos above 1000px are blocked. Using 550x550 px sits safely inside that range with crisp facial detail.',
      },
      {
        q: 'Can I make both my UPSC photo and signature here?',
        a: 'Yes, click the UPSC Photo or UPSC Signature preset inside the right panel, drag and zoom smoothly so the subject fills the square cleanly, and export a JPG right below the 300KB ceiling.',
      },
      {
        q: 'Is my UPSC registration photo stored anywhere online?',
        a: 'Never. ImageTrim runs strictly inside your browser without uploading files to external servers, protecting candidate identity photos and signatures completely.',
      },
    ],
    nextSteps: [
      { title: 'Compress PDF Under 300KB', desc: 'Shrink your ID proof PDF for UPSC OTR upload.', to: '/image-to-pdf', cta: 'Compress ID proof PDF' },
      { title: 'SSC Photo & Signature', desc: 'Format 3.5x4.5cm photos for SSC examinations.', to: '/ssc-photo-and-signature-resize', cta: 'Open SSC Resizer' },
      { title: 'Compress Under 100KB', desc: 'Trim image size comfortably into 20-100KB range.', to: '/compress-image-under-100kb', cta: 'Compress image under 100KB' },
      { title: 'Rotate & Straighten', desc: 'Fix tilted photo or signature orientation first.', to: '/rotate-image', cta: 'Rotate image online' },
    ],
  },

  panCardPhoto: {
    heading: 'How to Resize PAN Card Photo & Signature (NSDL & UTIITSL)',
    directSummary:
      'To resize your PAN card photo and signature for NSDL (Protean) or UTIITSL portals online, pick the NSDL 3.5x2.5cm (200 DPI) or UTIITSL 213x213px (300 DPI) preset, frame without stretching, and download a watermark-free JPG under 50KB right from your browser.',
    howToSteps: [
      {
        name: 'Upload portrait photo or black signature',
        text: 'Select a front-facing photo on white background or a clear black-ink signature scan.',
      },
      {
        name: 'Pick NSDL or UTIITSL preset',
        text: 'Choose UTIITSL Photo (213x213px @ 300 DPI), NSDL Photo (197x276px @ 200 DPI), or PAN Signature (<50KB).',
      },
      {
        name: 'Download PAN portal JPG',
        text: 'Export your JPG with embedded 300 DPI or 200 DPI headers ready for NSDL or UTIITSL upload.',
      },
    ],
    subUseCases: [
      {
        title: 'UTIITSL (213×213 px @ 300 DPI) vs. NSDL Protean (3.5×2.5 cm @ 200 DPI)',
        body: 'India handles new PAN applications across two official portals with distinct image dimensions. ImageTrim provides separate verified presets for both NSDL and UTIITSL so you avoid portal errors.',
      },
      {
        title: 'Supporting Aadhaar & Address Proof PDFs Under 300KB',
        body: 'After sizing your photo and signature, jump directly to ImageTrim PDF Suite to merge and compress supporting PDF documents under the 300KB NSDL page limit.',
      },
    ],
    comparisonTable: {
      title: 'NSDL (Protean) & UTIITSL PAN Card Specs',
      headers: ['Portal & Item', 'Dimensions & DPI', 'Max File Size', 'Format'],
      rows: [
        ['UTIITSL PAN Photo', '213 × 213 px @ 300 DPI', 'Under 30 KB', 'JPG'],
        ['UTIITSL Signature', '472 × 236 px @ 600/300 DPI', 'Under 60 KB', 'JPG'],
        ['NSDL (Protean) Photo', '3.5 × 2.5 cm (197 × 276 px @ 200 DPI)', 'Under 50 KB', 'JPG'],
        ['NSDL Signature', '2.0 × 4.5 cm (354 × 157 px @ 200 DPI)', 'Under 50 KB', 'JPG'],
      ],
    },
    faqs: [
      {
        q: 'What is the difference between NSDL and UTIITSL PAN photo requirements?',
        a: 'UTIITSL requires a square 213x213 pixel image at 300 DPI under 30KB, whereas NSDL (Protean) asks for 3.5 cm x 2.5 cm at 200 DPI (around 197x276 px) below 50KB. ImageTrim includes dedicated buttons for both portals with automatic DPI embedding.',
      },
      {
        q: 'Does ImageTrim automatically embed 300 DPI or 200 DPI metadata?',
        a: 'Yes, when you select any PAN card preset, ImageTrim embeds genuine JFIF density markers (300 DPI for UTIITSL, 200 DPI for NSDL) into the saved JPG file header without extra tools.',
      },
      {
        q: 'How do I remove a colored background behind my PAN card photo?',
        a: 'Open Remove Background first, pick the Pure White background option to isolate your portrait cleanly, download it, and then resize it using the NSDL or UTIITSL preset here.',
      },
    ],
    nextSteps: [
      { title: 'Remove Background', desc: 'Place portrait onto plain white background.', to: '/remove-background', cta: 'Make white background' },
      { title: 'Compress Under 50KB', desc: 'Adjust JPG bytes under 30KB or 50KB cap.', to: '/compress-image-to-50kb', cta: 'Compress photo to 50KB' },
      { title: 'Image to PDF Suite', desc: 'Combine and shrink PAN supporting PDFs.', to: '/image-to-pdf', cta: 'Open PDF Suite' },
      { title: 'Check / Change DPI', desc: 'Verify 200 DPI or 300 DPI header tags.', to: '/change-image-dpi', cta: 'Inspect image DPI' },
    ],
  },

  passportSheet: {
    heading: 'How to Make a 4x6 Passport Photo Print Sheet Free',
    directSummary:
      'To arrange 4, 6, or 8 passport photos on a 4x6 inch printable sheet at 300 DPI, upload your portrait once, select your copy count and photo cut size (35x45mm or 2x2"), toggle cut lines, and export an exact 1800x1200px JPG for studio printing.',
    howToSteps: [
      {
        name: 'Upload a clean passport photo',
        text: 'Load any cropped or uncropped portrait from your phone or computer into the sheet builder.',
      },
      {
        name: 'Pick 4, 6, or 8 copies & zoom fit',
        text: 'Select 8 copies (35x45mm) or 6/4 copies (2x2"), adjust Zoom, and toggle optional scissor guide borders.',
      },
      {
        name: 'Download 1800x1200px 300 DPI JPG',
        text: 'Save the print-ready 4x6 inch sheet and print it at any local photo lab or home inkjet printer.',
      },
    ],
    subUseCases: [
      {
        title: 'Printing 8 India/UK Passport Photos on One ₹10 4×6 Lab Print',
        body: 'Instead of paying studio markup for multiple prints, arrange 8 crisp 35×45mm copies side-by-side onto standard 4×6 inch photo paper at true 300 DPI resolution.',
      },
      {
        title: 'Clean Scissor Cut Guides',
        body: 'Toggle thin dashed borders between tiles so cutting apart individual passport copies at home with scissors or a paper trimmer stays straight and accurate.',
      },
    ],
    comparisonTable: {
      title: '4×6 Print Sheet Layout Configurations (@ 300 DPI)',
      headers: ['Sheet Layout', 'Individual Tile Size', 'Canvas Pixels @ 300 DPI', 'Copies on 4×6 Paper'],
      rows: [
        ['4×6 India / UK Sheet', '35 × 45 mm (413 × 531 px)', '1800 × 1200 px', '8 copies (4×2 grid)'],
        ['4×6 Standard 6-Up Sheet', '35 × 45 mm', '1800 × 1200 px', '6 copies (3×2 grid)'],
        ['4×6 US 2×2" Visa Sheet', '2 × 2 inches (600 × 600 px)', '1200 × 1800 px', '6 or 4 copies'],
      ],
    },
    faqs: [
      {
        q: 'What resolution is a 4x6 inch passport print sheet at 300 DPI?',
        a: 'A standard 4x6 inch print at 300 DPI measures 1800 pixels wide by 1200 pixels high in landscape layout (or 1200x1800 in portrait). ImageTrim builds the grid at exact 300 DPI dimensions and writes genuine JFIF 300 DPI metadata into the JPG file.',
      },
      {
        q: 'Can I place 8 passport photos on a single 4x6 inch sheet?',
        a: 'Yes, choose 8 Copies (4x2 Grid) with the 35x45mm India/UK/Schengen size preset. Up to eight 413x531 px passport tiles fit cleanly inside a 1800x1200 px sheet with clean margins for easy trimming.',
      },
      {
        q: 'Should I select "fit to paper" or "100% actual size" when printing?',
        a: 'Always print the downloaded 4x6 sheet at 100% actual size on borderless 4x6 photo paper with zero auto-cropping. That ensures every trimmed photo measures true 35x45mm or 2x2 inches.',
      },
    ],
    nextSteps: [
      { title: 'Passport Photo Maker', desc: 'Format single 35x45mm photo with white backdrop first.', to: '/passport-size-photo-maker', cta: 'Open Passport Photo Maker' },
      { title: 'Remove Background', desc: 'Replace busy background with clean white.', to: '/remove-background', cta: 'Make white background' },
      { title: 'SSC Photo & Signature', desc: 'Resize online exam copies under 50KB & 20KB.', to: '/ssc-photo-and-signature-resize', cta: 'Open SSC Resizer' },
      { title: 'Change Image DPI', desc: 'Inspect or upgrade photo DPI headers.', to: '/change-image-dpi', cta: 'Open DPI Tool' },
    ],
  },

  hindiCompress: {
    heading: 'Photo Ka Size Kam Kaise Kare (20KB, 50KB, 100KB Online)',
    directSummary:
      'Apni photo ya signature ka size bina quality kharab kiye 20KB, 50KB ya 100KB me kam karne ke liye ImageTrim par photo upload karein, target KB chunein aur bina kisi server upload ke turant download karein. Yahan koi signup ya watermark nahi hai.',
    howToSteps: [
      {
        name: 'Apni photo ya signature select karein',
        text: 'Mobile gallery ya computer se apni JPG, PNG ya WebP photo drop ya select karein.',
      },
      {
        name: '20KB, 50KB ya 100KB target chunein',
        text: 'Exam form ke hisab se 20KB (signature), 50KB (photo) ya 100KB button par click karein ya custom KB daalein.',
      },
      {
        name: 'Watermark-free photo download karein',
        text: 'Exact output KB size dekh kar Download button par click karein aur seedhe form me upload karein.',
      },
    ],
    subUseCases: [
      {
        title: 'SSC, UPSC, Railway aur Sarkari Form Ke Liye Photo MB se KB Me Badlein',
        body: 'Mobile camera se khinchi photo aam taur par 2MB se 5MB ki hoti hai jise sarkari portal reject kar dete hain. ImageTrim automatic aapki photo ki clear quality bachate hue use 20KB, 50KB ya 100KB ke andar le aata hai.',
      },
      {
        title: 'Signature Ka Size 10KB se 20KB Ke Beech Set Karein',
        body: 'Safed kagaz par kiye gaye signature ko 20KB preset ya Custom Target Size (jaise 16 KB) ki madad se saaf aur padhne layak rakhte hue compress karein.',
      },
      {
        title: '100% Surakshit: Aapki Photo Kahi Upload Nahi Hoti',
        body: 'Saara kaam seedhe aapke mobile ya laptop browser ke andar hota hai, isliye aapka Aadhaar, PAN, passport photo aur signature bilkul safe rehta hai.',
      },
    ],
    comparisonTable: {
      title: 'Sarkari Form Ke Liye Zaroori Photo aur Signature Size',
      headers: ['Form / Document', 'Zaroori Size Limit', 'Sahi Size / Pixel', 'Format'],
      rows: [
        ['SSC / Police Photo', '20 KB se 50 KB', '3.5 × 4.5 cm (413×531 px)', 'JPG'],
        ['SSC / Exam Signature', '10 KB se 20 KB', '4.0 × 2.0 cm (472×236 px)', 'JPG'],
        ['UPSC OTR Photo & Sign', '20 KB se 300 KB', '350×350 se 1000×1000 px', 'JPG'],
        ['Scholarship / Admission Form', '100 KB ke andar', 'Passport ya A4 scan', 'JPG / PDF'],
      ],
    },
    faqs: [
      {
        q: 'Mobile se photo ka size 20KB ya 50KB kaise kam karein?',
        a: 'Upar upload box mein apni photo chunein aur seedhe 20KB ya 50KB button par click karein. ImageTrim apne aap sahi quality aur resolution set karke kuch hi second mein portal-ready JPG photo taiyar kar deta hai.',
      },
      {
        q: 'Kya photo compress karne ke baad dhundhli (blur) ho jayegi?',
        a: 'Nahi, jab tak aap sahi KB target chunte hain aur extra side background pehle crop kar dete hain, aapka chehra aur text saaf rehta hai. PNG ki jagah JPG format rakhne se kam KB mein bhi clarity behtar milti hai.',
      },
      {
        q: 'Kya ImageTrim par photo ya signature upload karne mein koi khatra hai?',
        a: 'Bilkul nahi, kyunki aapki koi bhi file internet par kisi server par upload hi nahi hoti hai. Saari processing aapke hi phone ya computer ke browser ke andar hoti hai aur koi watermark bhi nahi lagta.',
      },
    ],
    nextSteps: [
      { title: 'SSC Photo & Signature', desc: 'SSC 3.5x4.5cm photo aur 4x2cm signature banayein.', to: '/ssc-photo-and-signature-resize', cta: 'SSC Resizer kholein' },
      { title: 'Compress to 20KB', desc: 'Signature ko 20KB ke andar compress karein.', to: '/compress-image-to-20kb', cta: '20KB Tool kholein' },
      { title: 'Passport 4×6 Sheet', desc: 'Ek 4x6 paper par 8 passport photo banayein.', to: '/passport-photo-4x6-print-sheet', cta: '4x6 Sheet Banayein' },
      { title: 'PAN Card Photo Tool', desc: 'NSDL aur UTIITSL ke liye photo size karein.', to: '/pan-card-photo-signature-resize', cta: 'PAN Photo Tool kholein' },
    ],
  },

  removeBg: {
    heading: 'How Browser Background Removal Works',
    directSummary:
      'To remove an image background online right in your browser, drop your portrait, product, or logo into ImageTrim. After a one-time cached AI cutout download, isolate clean subjects locally onto transparent PNG, pure white, shadow, blur, or custom photos.',
    howToSteps: [
      {
        name: 'Drop portrait, product, or logo',
        text: 'Upload any JPG, PNG, WebP, or HEIC image directly in your browser with zero server file uploads.',
      },
      {
        name: 'Auto cutout & backdrop selection',
        text: 'Let the cached browser AI model isolate the foreground, then choose Transparent PNG, Pure White, Blur, or a custom background.',
      },
      {
        name: 'Refine edges & download PNG/JPG',
        text: 'Tidy any hair or edges using the Erase or Restore brush in split view, then save locally.',
      },
    ],
    subUseCases: [
      {
        title: 'Transparent Cutouts for Products & Designs',
        body: 'Isolate products, shoes, portraits, and logos onto crisp transparent PNGs ready for Figma, Canva, Amazon listings, or slide decks.',
      },
      {
        title: 'White, Shadow, Blur, or Custom Backdrops',
        body: 'Switch between Transparent, Pure White, Black, Studio Shadow, Blur with adjustable strength, or your own uploaded background photo instantly without re-running cutout detection.',
      },
      {
        title: 'Quick Touch-Up Brushes',
        body: 'Use the Erase and Restore brushes alongside the Split Comparison slider to refine glasses, stray hair, or product spokes cleanly.',
      },
    ],
    comparisonTable: {
      title: 'Background Output Options & Best Formats',
      headers: ['Background Mode', 'Export Format', 'Ideal Use Case'],
      rows: [
        ['Transparent', 'PNG (with Alpha)', 'Logos, stickers, graphic design, overlays'],
        ['Pure White (#FFFFFF)', 'JPG / PNG', 'Passport photos, e-commerce product listings'],
        ['Studio Shadow / Blur', 'JPG', 'Portraits, social avatars, pitch decks'],
        ['Custom Image', 'JPG / PNG', 'Creative banners, ID backgrounds, thumbnails'],
      ],
    },
    faqs: [
      {
        q: 'Are my photos uploaded to an external AI server to remove the background?',
        a: 'No, your photos remain strictly inside your browser memory from start to finish. On first use, your browser downloads and caches the AI cutout model (~1 min on average), after which every future photo processes offline in seconds with zero server uploads.',
      },
      {
        q: 'How can I fix fine hair or small missed spots around the cutout?',
        a: 'Use the built-in Erase Brush or Restore Brush in the toolbar above the preview canvas while toggling Split Comparison. Painting refinements updates your cutout mask immediately so edges look clean before saving.',
      },
      {
        q: 'Can I replace the removed background with white, blur, or another image?',
        a: 'Yes, choose Transparent PNG for design software, Pure White for passport or e-commerce listings, Blurred Background with custom blur strength for portrait depth, or upload your own custom backdrop photo directly.',
      },
    ],
    nextSteps: [
      { title: 'Passport Photo Maker', desc: 'Size a white-background portrait for ID forms.', to: '/passport-size-photo-maker', cta: 'Make passport size photo' },
      { title: '4×6 Print Sheet', desc: 'Put 4, 6, or 8 passport photos on 4x6 paper.', to: '/passport-photo-4x6-print-sheet', cta: 'Make 4x6 Print Sheet' },
      { title: 'Compress Output PNG/JPG', desc: 'Shrink cutout file size for fast web loading.', to: '/compress-image', cta: 'Compress cutout image' },
      { title: 'PNG to JPG Converter', desc: 'Flatten transparent PNG onto white JPG.', to: '/png-to-jpg-converter', cta: 'Convert PNG to JPG' },
    ],
  },

  convert: {
    heading: 'How Browser Format Conversion Works',
    directSummary:
      'To convert images between JPG, PNG, WebP, AVIF, SVG, PDF, and HEIC online, upload your picture, choose one output preset, inspect the live converted KB estimate, and download right from your browser without server uploads or watermarks.',
    citationUrl: 'https://developers.google.com/speed/webp',
    citationLabel: 'Google Developers: WebP Compression Study (25-34% smaller than JPEG/PNG)',
    howToSteps: [
      {
        name: 'Drop JPG, PNG, WebP, or HEIC photo',
        text: 'Select or paste any modern photo (including iPhone HEIC files) inside the ImageTrim workspace.',
      },
      {
        name: 'Choose target format & quality',
        text: 'Pick WebP, AVIF, JPG, PNG, SVG, or PDF, adjust quality if applicable, and verify the live output KB readout.',
      },
      {
        name: 'Download clean converted file',
        text: 'Click Download Converted Image to save the exact chosen format locally with zero server wait.',
      },
    ],
    subUseCases: [
      {
        title: 'Modern Web Formats: WebP & AVIF vs. Legacy JPG',
        body: 'According to Google Developers benchmarks, WebP files average 25-34% smaller than comparable JPEGs, while AVIF shrinks payloads further for faster Core Web Vitals and LCP scores.',
      },
      {
        title: 'Transparency Handling: PNG/WebP to JPG',
        body: 'Because JPG lacks alpha transparency, ImageTrim clearly indicates when transparent areas will flatten onto pure white so logos never turn into black boxes.',
      },
      {
        title: 'HEIC iPhone Photo Support',
        body: 'Decode iPhone HEIC/HEIF camera images cleanly inside the browser and export universally compatible JPG or lightweight WebP files without extra desktop apps.',
      },
    ],
    comparisonTable: {
      title: 'Image Format Comparison Guide',
      headers: ['Format', 'Compression Type', 'Transparency', 'Best Use Case'],
      rows: [
        ['JPG / JPEG', 'Lossy', 'No (White fill)', 'Photos, forms, universal compatibility'],
        ['PNG', 'Lossless', 'Yes (Alpha)', 'Logos, screenshots, crisp text graphics'],
        ['WebP', 'Lossy & Lossless', 'Yes (Alpha)', 'Fast websites, Core Web Vitals, modern web'],
        ['AVIF', 'Next-Gen Lossy', 'Yes (Alpha)', 'Smallest possible web file sizes'],
        ['PDF', 'Document Container', 'Page-based', 'Printing, sharing, formal submissions'],
      ],
    },
    faqs: [
      {
        q: 'Which image format is fastest for websites: JPG, PNG, or WebP?',
        a: 'WebP is the strongest all-around web format because Google Developers studies show WebP lossless and lossy images save 25% to 34% compared with PNG and JPEG while preserving alpha transparency and crisp detail across modern browsers.',
      },
      {
        q: 'What happens to transparent pixels when converting PNG to JPG?',
        a: 'Because the JPG specification does not support transparency, ImageTrim fills transparent canvas pixels with pure white (#ffffff) before saving and displays a notice so icons and signatures do not render with dark edges.',
      },
      {
        q: 'Can I convert iPhone HEIC photos directly in the browser?',
        a: 'Yes, ImageTrim decodes HEIC and HEIF files locally inside your browser and converts them cleanly into JPG, PNG, WebP, or PDF without sending personal mobile photos over any network.',
      },
    ],
    nextSteps: [
      { title: 'JPG to WebP Converter', desc: 'Optimize JPG photos for modern web speed.', to: '/jpg-to-webp-converter', cta: 'Convert JPG to WebP' },
      { title: 'PNG to JPG Converter', desc: 'Flatten PNGs into compact JPG files.', to: '/png-to-jpg-converter', cta: 'Convert PNG to JPG' },
      { title: 'Bulk Image Converter', desc: 'Batch convert up to 50 images into ZIP.', to: '/bulk-image-converter', cta: 'Open Bulk Converter' },
      { title: 'Image to PDF Suite', desc: 'Combine multiple images into a multi-page PDF.', to: '/image-to-pdf', cta: 'Convert images to PDF' },
    ],
  },

  jpgToWebp: {
    heading: 'How to Convert JPG to WebP Online Free',
    directSummary:
      'To convert JPG to WebP online without losing sharpness, drop your JPG image here, adjust quality between 75% and 90%, check the live converted KB estimate, and download lightweight WebP assets directly inside your browser.',
    citationUrl: 'https://developers.google.com/speed/webp',
    citationLabel: 'Google Developers: WebP Compression Study',
    howToSteps: [
      {
        name: 'Drop your JPG image',
        text: 'Upload a camera JPG, hero banner, or blog graphic from your device.',
      },
      {
        name: 'Set WebP quality & verify KB output',
        text: 'Check the estimated WebP size right inside the converter before downloading.',
      },
      {
        name: 'Save lightweight WebP asset',
        text: 'Download clean watermark-free WebP ready to boost site speed and LCP.',
      },
    ],
    subUseCases: [
      {
        title: 'Improving Core Web Vitals & LCP Speed',
        body: 'Replacing large JPG hero banners and product galleries with WebP lowers Largest Contentful Paint (LCP) times and saves mobile user bandwidth.',
      },
      {
        title: 'Choosing Optimal WebP Quality (75% to 90%)',
        body: 'Google Developers research shows WebP files run 25-34% smaller than equivalent JPEGs at matching SSIM quality scores.',
      },
    ],
    comparisonTable: {
      title: 'JPG vs. WebP Comparison',
      headers: ['Metric', 'JPG / JPEG', 'WebP'],
      rows: [
        ['Typical Size Reduction', 'Baseline (100%)', '25% to 34% smaller at equal quality'],
        ['Transparency Support', 'No', 'Yes (8-bit alpha)'],
        ['Browser Support', '100% Universal', '97%+ All Modern Browsers'],
        ['Best For', 'Email, legacy forms, print', 'Websites, blogs, e-commerce, Core Web Vitals'],
      ],
    },
    faqs: [
      {
        q: 'How much smaller is WebP compared to standard JPG?',
        a: 'WebP lossy images are 25% to 34% smaller than comparable JPG files at equivalent structural similarity quality, as documented by Google Developers benchmarks. That size drop makes WebP ideal for blog images, product cards, and mobile websites.',
      },
      {
        q: 'Can I verify the converted WebP file size before saving?',
        a: 'Yes, ImageTrim renders a real converted Blob in browser memory and displays the updated KB or MB size immediately whenever you change the format or quality slider.',
      },
      {
        q: 'How do I convert dozens of JPG images to WebP at once?',
        a: 'Switch to Bulk Image Converter to drop up to 50 JPG, PNG, or HEIC images simultaneously and download all converted WebP files inside one neatly named ZIP archive.',
      },
    ],
    nextSteps: [
      { title: 'Bulk Image Converter', desc: 'Convert up to 50 JPGs to WebP at once.', to: '/bulk-image-converter', cta: 'Batch convert JPG to WebP' },
      { title: 'Smart Compress', desc: 'Hit an exact KB limit in WebP or JPG.', to: '/compress-image', cta: 'Compress WebP under target KB' },
      { title: 'PNG to JPG Converter', desc: 'Convert transparent PNGs into JPGs.', to: '/png-to-jpg-converter', cta: 'Convert PNG to JPG' },
      { title: 'All Image Formats', desc: 'Convert to AVIF, PNG, SVG, or PDF.', to: '/image-converter', cta: 'Open Full Image Converter' },
    ],
  },

  pngToJpg: {
    heading: 'How to Convert PNG to JPG Online Free',
    directSummary:
      'To convert heavy PNG screenshots or cutouts into lighter JPG files online, upload your PNG right in your browser. Transparent pixels automatically fill with clean white instead of black boxes, saving up to 80% file weight with zero uploads.',
    howToSteps: [
      {
        name: 'Drop your PNG image',
        text: 'Select any large screenshot, iPhone capture, or logo PNG from your device.',
      },
      {
        name: 'Verify white backdrop flattening & quality',
        text: 'Adjust JPG quality (80-92%) while previewing crisp flattened output without black artifacts.',
      },
      {
        name: 'Download lightweight JPG',
        text: 'Save a smaller .jpg file ready for portal forms, email, or web sharing.',
      },
    ],
    subUseCases: [
      {
        title: 'Clean White Flattening for Transparent PNGs',
        body: 'ImageTrim paints a pure white layer beneath transparent pixels before JPEG encoding so signatures, icons, and cutouts stay bright and clean.',
      },
      {
        title: 'Preparing Files for Forms Requiring .jpg Only',
        body: 'Government portals, KYC systems, and exam sites often reject .png files even when small. Converting cleanly to .jpg prevents format validation errors.',
      },
    ],
    comparisonTable: {
      title: 'PNG vs. JPG Conversion Quick Guide',
      headers: ['Feature', 'PNG Source', 'JPG Output'],
      rows: [
        ['File Weight for Photos', 'Large (Lossless)', 'Substantially smaller for photos'],
        ['Transparent Background', 'Alpha channel', 'Automatically filled with #FFFFFF white'],
        ['Form & Portal Acceptance', 'Sometimes restricted', 'Accepted virtually everywhere'],
      ],
    },
    faqs: [
      {
        q: 'Why does converting a PNG screenshot to JPG reduce its file size so much?',
        a: 'PNG uses lossless compression designed for flat graphics, which stores huge byte tables for complex photos and high-DPI screenshots. Converting to JPG applies perceptual compression that strips invisible color noise and reduces weight dramatically.',
      },
      {
        q: 'What happens to transparent areas when converting PNG to JPG?',
        a: 'Because JPG has no transparency channel, ImageTrim fills all transparent regions with pure white (#ffffff) before encoding so your image never develops ugly black patches.',
      },
      {
        q: 'Can I shrink the converted JPG below 100KB or 50KB afterward?',
        a: 'Yes, click Compress Under 100KB or Compress to 50KB below the preview if you need to meet a strict government portal file weight rule.',
      },
    ],
    nextSteps: [
      { title: 'Compress Under 100KB', desc: 'Shrink your converted JPG under 100KB.', to: '/compress-image-under-100kb', cta: 'Compress JPG under 100KB' },
      { title: 'Compress to 50KB', desc: 'Hit strict 50KB exam portal limits.', to: '/compress-image-to-50kb', cta: 'Compress JPG to 50KB' },
      { title: 'JPG to WebP Converter', desc: 'Convert JPG to WebP for faster websites.', to: '/jpg-to-webp-converter', cta: 'Convert JPG to WebP' },
      { title: 'Remove Background', desc: 'Cut out subjects into clean white or PNG.', to: '/remove-background', cta: 'Remove background online' },
    ],
  },

  pdf: {
    heading: 'How Browser Image-to-PDF & PDF Tools Work',
    directSummary:
      'To combine images into a PDF, compress heavy PDFs under strict KB caps, merge, split, or extract PDF pages online, pick your PDF tool tab and process documents locally in your browser using pdf-lib and PDF.js with zero server uploads.',
    howToSteps: [
      {
        name: 'Select your PDF task tab',
        text: 'Pick Images to PDF, Compress PDF, PDF to Images, Merge PDF, or Split PDF from the top bar.',
      },
      {
        name: 'Upload file & set target KB or layout',
        text: 'Drop your document or scans, pick A4/Letter layout or drag the custom PDF size reduction bar.',
      },
      {
        name: 'Download processed PDF or ZIP',
        text: 'Save your compressed or merged PDF locally, with automatic protection against saving larger-than-original PDFs.',
      },
    ],
    subUseCases: [
      {
        title: 'Accurate PDF Compression Slider with Smaller-Original Safeguard',
        body: 'Drag the custom reduction bar or pick Under 150KB, 300KB, or 500KB. If a PDF is already compact and re-compressing does not shrink it further, ImageTrim alerts you clearly and defaults to downloading the smaller original file.',
      },
      {
        title: 'Combining JPG & PNG Scans into One A4 PDF',
        body: 'Select multiple marksheets or receipts, pick A4 or Letter size, and generate one clean multi-page PDF without page distortion.',
      },
    ],
    comparisonTable: {
      title: 'PDF Power Suite Modes & Capabilities',
      headers: ['PDF Tool Mode', 'Input Files', 'Output Format', 'Best Use Case'],
      rows: [
        ['Images to PDF', 'Multiple JPG, PNG, WebP', 'Single PDF (A4/A3/Letter)', 'Notes, receipts, scanned ID portfolios'],
        ['Compress PDF', '1 PDF Document', 'Target-sized PDF', 'Government uploads, email attachments'],
        ['PDF to Images', '1 PDF Document', 'JPG or PNG + ZIP', 'Sharing slides or pages on social media'],
        ['Merge PDF', '2+ PDF Documents', 'Single Combined PDF', 'Joining certificates or reports'],
        ['Split PDF', '1 Multi-page PDF', 'Individual Page PDFs (ZIP)', 'Extracting single certificates or chapters'],
      ],
    },
    faqs: [
      {
        q: 'Are confidential marksheets and bank PDFs uploaded to a server?',
        a: 'No, all PDF rendering, compression, merging, and page extraction execute locally inside your own browser using PDF.js, pdf-lib, and jsPDF. Your documents never touch any cloud server, keeping financial statements and identity proofs strictly private.',
      },
      {
        q: 'What if compressing a PDF results in a file larger than the original?',
        a: 'Some text-only PDFs are already tightly compressed internally. When re-encoding fails to save bytes, ImageTrim displays a clear notice stating the file is already optimized and lets you download your original smaller PDF immediately.',
      },
      {
        q: 'How closely does the downloaded PDF match the estimated compressed size?',
        a: 'ImageTrim measures actual output bytes from a binary-search quality and scale pass in browser memory, so the shown estimated size matches the real saved PDF blob accurately.',
      },
    ],
    nextSteps: [
      { title: 'Change Image DPI', desc: 'Upgrade scan DPI to 300 DPI before creating PDF.', to: '/change-image-dpi', cta: 'Set 300 DPI for print' },
      { title: 'Compress Images First', desc: 'Optimize photos before embedding into PDFs.', to: '/compress-image', cta: 'Compress images online' },
      { title: 'UPSC Photo & PDF Prep', desc: 'Format UPSC OTR photos right alongside PDFs.', to: '/upsc-photo-resize', cta: 'Open UPSC Photo Resizer' },
      { title: 'PAN Card Photo Tool', desc: 'Resize NSDL/UTIITSL PAN photos & signs.', to: '/pan-card-photo-signature-resize', cta: 'Open PAN Photo Tool' },
    ],
  },

  dpi: {
    heading: 'How Image DPI Conversion & Print Quality Works',
    directSummary:
      'To check an image’s real DPI metadata or embed 200, 300, or 600 DPI print headers online, drop your photo into ImageTrim. Update JFIF/PNG headers losslessly without resizing pixels, inspect physical print inches, or upscale sharpness locally.',
    howToSteps: [
      {
        name: 'Drop image to inspect real DPI',
        text: 'Upload your JPG or PNG to immediately read genuine JFIF or pHYs DPI headers (or confirm if unspecified).',
      },
      {
        name: 'Choose 200, 300, or 600 DPI preset',
        text: 'Select lossless header update (keeps original pixels) or pixel resampling to calculate exact print dimensions.',
      },
      {
        name: 'Download print-ready image',
        text: 'Export with verified 200, 300, or 600 DPI markers readable by Windows Explorer, Photoshop, and portals.',
      },
    ],
    subUseCases: [
      {
        title: 'Header Metadata Embedding vs. Pixel Resampling',
        body: 'Lossless Header mode injects 200 or 300 DPI metadata directly into your JFIF/PNG file bytes without changing file quality or re-encoding pixels. Resample mode increases pixel resolution when needed for larger physical prints.',
      },
      {
        title: 'Honest Missing-DPI Detection',
        body: 'Standard smartphone photos often omit embedded DPI markers. ImageTrim reports unspecified metadata transparently rather than fabricating inaccurate numbers.',
      },
    ],
    comparisonTable: {
      title: 'DPI Resolution Reference Standards',
      headers: ['DPI Value', 'Standard Application', 'Pixels Needed for 4×6" Print'],
      rows: [
        ['72 / 96 DPI', 'Screens, websites, social media', '288 × 432 px (not for print)'],
        ['200 DPI', 'NSDL PAN cards, office documents, scans', '800 × 1200 px'],
        ['300 DPI', 'Commercial printing, passports, UTIITSL PAN', '1200 × 1800 px'],
        ['600 DPI', 'Archival scans, line art, photo studios', '2400 × 3600 px'],
      ],
    },
    faqs: [
      {
        q: 'Does changing DPI to 300 verify inside Windows Properties and Photoshop?',
        a: 'Yes, ImageTrim writes genuine JFIF APP0 resolution tags for JPG images and PNG pHYs chunks for PNG files. Desktop tools like Windows Details, macOS Preview, and Adobe Photoshop read the exact updated 300 DPI value cleanly.',
      },
      {
        q: 'Why does changing DPI in Lossless Header mode keep file size identical?',
        a: 'Lossless Header mode modifies only the tiny header bytes recording dots-per-inch without re-encoding image pixel data. That prevents unintended quality degradation or unexpected file bloat during metadata updates.',
      },
      {
        q: 'What does it mean if Check Image DPI says "Not specified in metadata"?',
        a: 'Many smartphone cameras and messaging apps omit DPI tags entirely, leaving viewers to assume a 72 DPI or 96 DPI display fallback. Selecting 200 or 300 DPI here embeds an explicit print density header cleanly.',
      },
    ],
    nextSteps: [
      { title: 'PAN Card Photo Tool', desc: 'Apply 200 DPI NSDL or 300 DPI UTIITSL presets.', to: '/pan-card-photo-signature-resize', cta: 'Open PAN Photo Tool' },
      { title: 'Passport Photo Maker', desc: 'Size 35x45mm & 2x2 inch photos at 300 DPI.', to: '/passport-size-photo-maker', cta: 'Create 300 DPI passport photo' },
      { title: '4×6 Print Sheet', desc: 'Tile 8 passport photos @ 300 DPI onto 4x6 paper.', to: '/passport-photo-4x6-print-sheet', cta: 'Make 4x6 Print Sheet' },
      { title: 'Compress to 50KB', desc: 'Keep high-DPI prints under strict KB limits.', to: '/compress-image-to-50kb', cta: 'Compress photo to 50KB' },
    ],
  },

  watermark: {
    heading: 'How to Add Watermarks to Photos Online',
    directSummary:
      'To add custom text or a brand logo watermark online without clipping edges, drop your photo into ImageTrim, choose single 9-grid alignment or diagonal tiled proofing, adjust size and opacity, and download cleanly from your browser.',
    howToSteps: [
      {
        name: 'Upload main image',
        text: 'Drop the photo or ID document copy you want to protect onto the workspace.',
      },
      {
        name: 'Add custom text or upload your logo',
        text: 'Type watermark text or pick a transparent PNG logo, then adjust opacity, scale, and 9-grid position.',
      },
      {
        name: 'Export watermarked image locally',
        text: 'Download your finished JPG or PNG with crisp, unclipped edge spacing and zero server uploads.',
      },
    ],
    subUseCases: [
      {
        title: 'Responsive Edge Padding on Bottom-Right & Corner Stamps',
        body: 'Watermark text measures canvas pixel bounds automatically and enforces smart minimum padding plus responsive font scaling so long text never clips outside the bottom-right corner.',
      },
      {
        title: 'Logo Image Upload & Diagonal Tiled Document Protection',
        body: 'Stamp transparent PNG studio logos in corners or switch Display Style to Tiled Pattern for KYC document masking ("FOR VERIFICATION ONLY").',
      },
    ],
    comparisonTable: {
      title: 'Recommended Watermark Presets by Use Case',
      headers: ['Use Case', 'Display Style', 'Opacity', 'Recommended Placement'],
      rows: [
        ['Photography Client Proof', 'Tiled Pattern', '20% to 35%', 'Full canvas repeat'],
        ['Social Media Brand Tag', 'Single Position', '65% to 85%', 'Bottom Right or Bottom Left'],
        ['ID / KYC Document Masking', 'Tiled Pattern', '35% to 50%', 'Diagonal across full page'],
      ],
    },
    faqs: [
      {
        q: 'Can I upload my own brand logo image instead of plain text?',
        a: 'Yes, toggle Logo Image inside the right-hand watermark drawer to upload any PNG, SVG, or WebP logo. You can scale logo width cleanly by percentage, lower opacity, and position it in any of the nine corner/center grid points.',
      },
      {
        q: 'Why will long bottom-right watermark text not clip off the edge anymore?',
        a: 'ImageTrim measures actual rendered text width on the HTML5 canvas, reserves responsive margin padding of at least 16px or 3% of image dimensions, and scales down oversized fonts if needed so the entire label remains clearly visible inside the image.',
      },
      {
        q: 'Are KYC ID proofs and watermarked photos processed offline?',
        a: 'Yes, all watermark drawing happens strictly inside your browser canvas memory. Sensitive identity proofs with "FOR KYC ONLY" text never travel across any internet server.',
      },
    ],
    nextSteps: [
      { title: 'Resize Image', desc: 'Resize watermarked proofs for client web sharing.', to: '/resize-image', cta: 'Resize watermarked photo' },
      { title: 'Compress Image', desc: 'Shrink file size before emailing proofs.', to: '/compress-image', cta: 'Compress image size' },
      { title: 'Rotate & Straighten', desc: 'Fix sideways orientation before watermarking.', to: '/rotate-image', cta: 'Rotate photo orientation' },
      { title: 'Image to PDF', desc: 'Export watermarked ID proofs as PDF.', to: '/image-to-pdf', cta: 'Save image as PDF' },
    ],
  },

  rotate: {
    heading: 'How Browser Rotation, Straightening & Flipping Works',
    directSummary:
      'To rotate sideways photos, straighten tilted horizons (-45° to +45°), or mirror-flip selfies online, drop your image into ImageTrim, click 90° turns or drag the fine straighten slider, and export cleanly in JPG, PNG, or WebP right from your browser.',
    howToSteps: [
      {
        name: 'Drop your tilted or sideways image',
        text: 'Load any photo, document scan, or selfie directly from your phone or computer.',
      },
      {
        name: 'Rotate 90°, flip, or fine straighten',
        text: 'Use quarter-turn buttons, Horizontal/Vertical mirror flips, or the -45° to +45° straighten slider.',
      },
      {
        name: 'Download corrected pixel orientation',
        text: 'Export your permanently upright image in JPG, PNG, or WebP without relying on fragile EXIF flags.',
      },
    ],
    subUseCases: [
      {
        title: 'Fixing Sideways Camera Scans Permanently',
        body: 'Exam portals frequently strip EXIF orientation metadata and render portrait scans sideways. Baking pixels directly at 90° or 270° keeps scans upright on every website.',
      },
      {
        title: 'Fine Horizon Straightening (-45° to +45°)',
        body: 'Level tilted scanned forms, handwritten signatures, or architectural horizons smoothly in 0.5-degree increments before cropping margins.',
      },
    ],
    comparisonTable: {
      title: 'Quick Transform Actions Reference',
      headers: ['Action', 'Result', 'Common Use Case'],
      rows: [
        ['90° Right / Left', 'Quarter-turn clockwise or counter-clockwise', 'Fixing landscape vs. portrait camera orientation'],
        ['Fine Straighten (-45° to +45°)', 'Smooth angular correction', 'Leveling tilted ID scans and horizons'],
        ['Flip H (Horizontal)', 'Left-to-right mirror', 'Un-mirroring webcam or selfie photos'],
        ['Flip V (Vertical)', 'Top-to-bottom reflection', 'Correcting upside-down reflections'],
      ],
    },
    faqs: [
      {
        q: 'Will rotating an image permanently fix sideways display on upload portals?',
        a: 'Yes, unlike metadata-only editors that change a hidden EXIF number portals often ignore, ImageTrim transforms the actual pixel grid cleanly so your image displays upright on every browser, PDF, and exam form.',
      },
      {
        q: 'Can I straighten a slightly crooked scanned document or signature?',
        a: 'Yes, drag the Fine Straighten Angle slider anywhere between -45 and +45 degrees in 0.5° steps (or enter an exact number) while viewing live canvas alignment before downloading.',
      },
      {
        q: 'Which formats can I save rotated and flipped images in?',
        a: 'You can save your transformed asset locally as JPG, PNG, or WebP without any server uploads or watermarks.',
      },
    ],
    nextSteps: [
      { title: 'Crop Image', desc: 'Trim extra borders after straightening tilt.', to: '/crop-image', cta: 'Crop rotated image' },
      { title: 'SSC Signature Prep', desc: 'Format straightened signature to 10-20KB.', to: '/ssc-photo-and-signature-resize', cta: 'Open SSC Resizer' },
      { title: 'Compress Image', desc: 'Reduce file size after rotating.', to: '/compress-image', cta: 'Compress rotated photo' },
      { title: 'Watermark Image', desc: 'Add copyright text after fixing alignment.', to: '/watermark-image', cta: 'Add watermark to photo' },
    ],
  },

  base64: {
    heading: 'How Image to Base64 Encoding & Decoding Works',
    directSummary:
      'To convert images into copy-ready Base64 Data URIs or decode Base64 strings back into previewable image files online, drop an asset or paste valid Base64 code into ImageTrim with clear format validation and 100% browser privacy.',
    howToSteps: [
      {
        name: 'Choose Encode or Decode mode',
        text: 'Pick Image to Base64 to generate copy-ready Data URIs, or switch to Base64 to Image to render text strings.',
      },
      {
        name: 'Upload asset or paste Base64 string',
        text: 'Drop an image file or paste either a full data:image/... URI or raw Base64 payload for validation.',
      },
      {
        name: 'Copy URI or download decoded image',
        text: 'Copy clean HTML/CSS-ready output with one click or download valid decoded images without broken previews.',
      },
    ],
    subUseCases: [
      {
        title: 'Strict Parse Validation on Malformed Strings',
        body: 'When decoding API responses or text snippets, malformed Base64 input is flagged immediately with an actionable error alert rather than showing broken image boxes or enabling empty downloads.',
      },
      {
        title: 'Inline HTML, CSS & React Component Embedding',
        body: 'Embed small SVG icons and email header marks cleanly using copyable `<img src="..." />` and CSS `url(...)` snippets.',
      },
    ],
    comparisonTable: {
      title: 'Base64 Size & Usage Considerations',
      headers: ['Asset Size', 'Recommended Approach', 'Why'],
      rows: [
        ['Under 5 KB (Icons, SVGs)', 'Inline Base64 Data URI', 'Saves an extra network round-trip'],
        ['5 KB to 50 KB', 'Case-by-case / Email templates', 'Base64 adds ~33% text overhead'],
        ['Over 50 KB (Photos)', 'External WebP / JPG file', 'Avoids bloating HTML/CSS and keeps browser cache fast'],
      ],
    },
    faqs: [
      {
        q: 'Does Base64 encoding increase the size of an image string?',
        a: 'Yes, Base64 text encoding adds roughly 33% character overhead compared with raw binary image bytes because 3 bytes map to 4 ASCII characters. Compressing to WebP or tiny PNG icons beforehand keeps inline Data URIs lightweight.',
      },
      {
        q: 'What happens if I paste invalid or corrupted Base64 text in Decode mode?',
        a: 'ImageTrim checks string structure and decoded image headers before displaying anything. Invalid payloads display a helpful error banner instead of a broken icon and disable the download button so you never save corrupt zero-byte files.',
      },
      {
        q: 'Can I decode raw Base64 strings missing the data:image/png;base64 prefix?',
        a: 'Yes, ImageTrim recognizes magic byte signatures across PNG, JPEG, GIF, WebP, BMP, and SVG automatically even when the Data URI prefix is omitted.',
      },
    ],
    nextSteps: [
      { title: 'JPG to WebP Converter', desc: 'Shrink photos before encoding to Base64.', to: '/jpg-to-webp-converter', cta: 'Convert to lightweight WebP' },
      { title: 'Smart Compress', desc: 'Minimize image bytes before Base64 conversion.', to: '/compress-image', cta: 'Compress image size' },
      { title: 'Bulk Converter', desc: 'Process up to 50 assets at once.', to: '/bulk-image-converter', cta: 'Open Bulk Image Converter' },
      { title: 'Image Converter', desc: 'Convert to SVG, AVIF, PNG, or JPG.', to: '/image-converter', cta: 'Open Image Converter' },
    ],
  },

  bulk: {
    heading: 'How Bulk Image Conversion Works',
    directSummary:
      'To bulk convert up to 50 images simultaneously into JPG, PNG, WebP, or BMP online, drop your folder right into ImageTrim. Every file converts locally with unique filename deduplication inside a clean ZIP archive and accurate per-file KB savings.',
    howToSteps: [
      {
        name: 'Drop up to 50 images together',
        text: 'Select mixed JPG, PNG, WebP, AVIF, or HEIC images from a folder into the bulk queue.',
      },
      {
        name: 'Choose target format & batch quality',
        text: 'Pick WebP, JPG, PNG, or BMP and adjust output quality once for the whole batch.',
      },
      {
        name: 'Download deduplicated ZIP archive',
        text: 'Click Convert & Download ZIP to save every converted file safely with automatic name deduplication.',
      },
    ],
    subUseCases: [
      {
        title: 'Collision-Safe ZIP Filenames Without Silent Overwrites',
        body: 'If you upload photo.jpg and photo.png together while converting both to WebP, ImageTrim renames duplicates cleanly (`photo.webp`, `photo-png-1.webp`) and lists every rename notice rather than silently overwriting files inside the ZIP.',
      },
      {
        title: 'Real Per-File Converted Output Sizes & Net Saved %',
        body: 'Each queue card updates live with its genuine converted byte weight and accurate size change percentage so you see exact savings across the batch.',
      },
    ],
    comparisonTable: {
      title: 'Bulk Image Processing Limits & Outputs',
      headers: ['Parameter', 'Specification'],
      rows: [
        ['Maximum Batch Size', 'Up to 50 images per ZIP batch'],
        ['Accepted Input Formats', 'JPG, PNG, WebP, AVIF, HEIC, BMP, TIFF, SVG'],
        ['Output Formats', 'JPG, PNG, WebP, BMP (packaged cleanly in .zip)'],
        ['Server Upload Required', 'None (100% local browser processing)'],
      ],
    },
    faqs: [
      {
        q: 'What happens if two uploaded images share the same filename inside the ZIP?',
        a: 'ImageTrim automatically deduplicates colliding output filenames before writing entries into the ZIP archive and shows a clear notice listing renamed files. Every single image you uploaded is preserved cleanly with zero silent overwrites.',
      },
      {
        q: 'How many images can I convert simultaneously in one batch?',
        a: 'You can drop and convert up to 50 images in one queue right inside your browser, track live conversion progress per file, and export the entire collection inside one ZIP download.',
      },
      {
        q: 'Which output format delivers the smallest batch size for websites?',
        a: 'Selecting WEBP at 80% to 85% quality usually gives the best balance of fast page speed and sharp detail across product catalogs, cutting batch weight substantially compared with legacy formats.',
      },
    ],
    nextSteps: [
      { title: 'JPG to WebP Single', desc: 'Fine-tune single hero images with live size preview.', to: '/jpg-to-webp-converter', cta: 'Convert JPG to WebP' },
      { title: 'Image to PDF', desc: 'Combine multiple images into a single PDF instead of ZIP.', to: '/image-to-pdf', cta: 'Merge images into PDF' },
      { title: 'Smart Compress', desc: 'Batch or single compress to exact KB targets.', to: '/compress-image', cta: 'Compress to exact KB' },
      { title: 'All Format Converter', desc: 'Export single files to AVIF or SVG.', to: '/image-converter', cta: 'Open Image Converter' },
    ],
  },

  workYourWay: {
    heading: 'How ImageTrim Everyday Workflows Work',
    directSummary:
      'Keep your document, mobile form, and batch tasks simple inside one browser workspace: build or shrink PDFs, format exam photos on phones, and convert entire folders into ZIP archives privately on your device.',
    howToSteps: [
      {
        name: 'Choose a focused workflow mode',
        text: 'Jump straight into Document PDF Mode, India Exam Form Mode, or Batch Archive Mode.',
      },
      {
        name: 'Drop files right from mobile or desktop',
        text: 'Upload JPG, PNG, WebP, HEIC, or PDF files locally with zero signup barriers.',
      },
      {
        name: 'Download verified outputs',
        text: 'Export accurate 300 DPI photos, target-KB JPGs, or deduplicated ZIPs cleanly.',
      },
    ],
    subUseCases: [
      {
        title: 'Document Mode for PDF Creation & Compression',
        body: 'Turn photos into formatted A4 PDFs, reduce multi-page PDF sizes with custom targets, and extract page images without desktop subscriptions.',
      },
      {
        title: 'Responsive Touch Editing on Any Mobile Browser',
        body: 'Every tool scales smoothly for iOS Safari and Android Chrome so you can shrink, crop, and prepare exam photos right from your phone.',
      },
    ],
    comparisonTable: {
      title: 'ImageTrim Workflow Summary',
      headers: ['Workflow Mode', 'Core Tools', 'Primary Output'],
      rows: [
        ['Document Mode', 'Images to PDF, Compress PDF, Merge & Split', 'PDF / Extracted Page Images'],
        ['Exam & Mobile Form', 'SSC / UPSC / PAN Photo Resizer, 20KB/50KB Compress', 'Form-ready JPG / 4×6 Print Sheet'],
        ['Developer & Batch', 'Bulk Converter (50 files), Base64 Encoder', 'ZIP Archive / Data URI'],
      ],
    },
    faqs: [
      {
        q: 'Do ImageTrim workflows require installing a desktop app or browser extension?',
        a: 'No, every workflow runs natively inside modern Chrome, Safari, Firefox, and Edge browsers with zero downloads or plugins required. Mobile users can also add ImageTrim to their home screen as a fast PWA.',
      },
      {
        q: 'Is my data shared between tools on any external server?',
        a: 'Never. All image, signature, and PDF processing runs strictly inside local browser memory on your own device with zero remote uploads.',
      },
    ],
    nextSteps: [
      { title: 'PDF Power Suite', desc: 'Compress, convert, merge, and split PDFs.', to: '/image-to-pdf', cta: 'Open Image to PDF Suite' },
      { title: 'Smart Compress', desc: 'Compress JPG, PNG, and WebP to exact KB.', to: '/compress-image', cta: 'Compress image online' },
      { title: 'SSC Photo & Signature', desc: 'Resize 3.5x4.5cm photos & 4x2cm signs cleanly.', to: '/ssc-photo-and-signature-resize', cta: 'Open SSC Photo Tool' },
      { title: 'Bulk Converter', desc: 'Batch process up to 50 images into ZIP.', to: '/bulk-image-converter', cta: 'Open Bulk Image Converter' },
    ],
  },
};
