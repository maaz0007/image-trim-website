/**
 * Query Fan-Out Educational Content for AEO (Answer Engine Optimization) & GEO (Generative Engine Optimization)
 * Provides Direct Summary blocks, H2/H3 sub-use-cases, structured HTML tables, FAQs, and Hub-and-Spoke next-step links.
 */

export const TOOL_CONTENT = {
  compress: {
    heading: 'How Browser Image Compression Works',
    directSummary:
      'Shrink JPG, PNG, and WebP photos right in your browser without sending them to a server. Pick a KB or MB preset or set a custom quality level to save smaller, watermark-free photos in seconds.',
    subUseCases: [
      {
        title: 'Target Size vs. Quality Slider',
        body: 'Target Size mode automatically adjusts quality and sizing until your file drops under a strict cap like 50KB, 100KB, or 200KB. Quality Slider mode keeps your exact pixel dimensions and lets you tune compression from 5% to 100%.',
      },
      {
        title: 'Picking JPG, WebP, or PNG',
        body: 'Save photos as JPG or WebP when you do not need transparency for much smaller files. Keep PNG for logos, screenshots, and graphics that have transparent areas.',
      },
      {
        title: 'Private on Your Device',
        body: 'All resizing and saving happens inside your browser memory, so ID scans, forms, and personal photos never travel across the network.',
      },
    ],
    comparisonTable: {
      title: 'Quick Compression Target Guide',
      headers: ['Target File Size', 'Best Output Format', 'Recommended Use Case', 'Expected Quality'],
      rows: [
        ['Under 50 KB', 'JPG / WebP', 'Government exam forms, signatures, passport uploads', 'Good for ID thumbnails'],
        ['Under 100 KB', 'JPG / WebP', 'Job portals, college admission forms, web avatars', 'Crisp web & form clarity'],
        ['200 KB – 500 KB', 'JPG / WebP', 'Blog hero banners, e-commerce product listings', 'High visual detail'],
        ['1 MB – 2 MB', 'JPG / PNG', 'High-res photography, portfolio showcases', 'Near-lossless fidelity'],
      ],
    },
    faqs: [
      {
        q: 'How do I make an image smaller without making it look blurry?',
        a: 'Try WebP or JPG around 75% to 85% quality, or pick a Target Size preset so ImageTrim reduces file weight before shrinking pixel dimensions.',
      },
      {
        q: 'Does ImageTrim add watermarks or ask me to sign up?',
        a: 'No. Everything is free to use without creating an account, and we never stamp a watermark onto your saved images.',
      },
      {
        q: 'Are my photos uploaded anywhere when I compress them?',
        a: 'No. Your browser does all the compression on your own device.',
      },
      {
        q: 'How can I compress an image under a strict 100KB or 50KB limit?',
        a: 'Click the 100 KB or 50 KB button, or type your own KB limit into Custom Target Size.',
      },
    ],
    nextSteps: [
      { title: 'Compress Under 100KB', desc: 'Hit strict 100KB form & portal upload caps.', to: '/compress-image-under-100kb', cta: 'Compress image under 100KB' },
      { title: 'Compress to 50KB', desc: 'Shrink ID photos & signatures under 50KB.', to: '/compress-image-to-50kb', cta: 'Compress photo to 50KB' },
      { title: 'Resize & Crop', desc: 'Match exact pixel width and height first.', to: '/resize-image', cta: 'Resize image dimensions' },
      { title: 'JPG to WebP', desc: 'Cut web image weight further with WebP.', to: '/jpg-to-webp-converter', cta: 'Convert JPG to WebP' },
    ],
  },

  compress100kb: {
    heading: 'How to Compress an Image Under 100KB Online',
    directSummary:
      'Need a photo under 100KB for an upload form? Drop it here with the 100KB limit already selected and get a clean, portal-ready file right inside your browser.',
    subUseCases: [
      {
        title: 'Meeting Online Application & Job Portal Limits',
        body: 'Many government, university, and HR portals reject photos larger than 100KB. Setting the target ceiling to 100KB ensures your file passes validation on the first attempt without manual trial and error.',
      },
      {
        title: 'Best Format for Sub-100KB Quality',
        body: 'Always select JPG or WebP when compressing multi-megapixel camera photos under 100KB. Lossless PNG files often stay above 300KB unless resized aggressively.',
      },
      {
        title: 'Combine Resizing Before Compressing Large DSLR Files',
        body: 'If your original image exceeds 4000px wide, resizing it to 1000–1200px first keeps textures noticeably sharper inside a 100KB budget.',
      },
    ],
    comparisonTable: {
      title: '100KB Compression Workflow Benchmarks',
      headers: ['Original File Size', 'Output Format', 'Target Limit', 'Typical Visual Result'],
      rows: [
        ['3 MB Smartphone Photo', 'JPG', 'Under 100 KB', '96% smaller, clean form-ready portrait (with slight re-encoding softening)'],
        ['1.5 MB Scanned Document', 'JPG', 'Under 100 KB', 'Readable text, clean edges'],
        ['800 KB PNG Screenshot', 'JPG / WebP', 'Under 100 KB', 'Sharp UI with compact size'],
      ],
    },
    faqs: [
      {
        q: 'Will my compressed image be guaranteed under 100KB?',
        a: 'Yes. Target Size mode iterates quality and proportional scaling until the resulting Blob size is strictly at or below 100KB.',
      },
      {
        q: 'Why is my PNG still large when compressed?',
        a: 'PNG uses lossless compression; switching Output Format to JPG or WebP allows lossy optimization so detailed photos easily drop below 100KB.',
      },
      {
        q: 'Is there any signup or watermark on 100KB compressed images?',
        a: 'No signup is needed and no watermark is ever placed on your exported image.',
      },
    ],
    nextSteps: [
      { title: 'Compress to 50KB', desc: 'Need an even tighter 50KB exam or ID file?', to: '/compress-image-to-50kb', cta: 'Compress image to 50KB' },
      { title: 'All Compress Presets', desc: 'Compress to 200KB, 500KB, 1MB, or custom %.', to: '/compress-image', cta: 'Open Smart Image Compressor' },
      { title: 'Passport Photo Maker', desc: 'Format exact 35x45mm or 2x2 inch dimensions.', to: '/passport-size-photo-maker', cta: 'Create passport size photo' },
      { title: 'Change Image DPI', desc: 'Set 200 or 300 DPI print metadata.', to: '/change-image-dpi', cta: 'Change image DPI to 300' },
    ],
  },

  compress50kb: {
    heading: 'How to Compress an Image to 50KB for Forms & Signatures',
    directSummary:
      'Shrink passport photos, scanned signatures, and ID images strictly under 50KB right on your device, with no files sent to a server.',
    subUseCases: [
      {
        title: 'Government Exam, SSC, UPSC & Passport Portals',
        body: 'Indian and international application forms commonly enforce a strict 20KB to 50KB ceiling for candidate photos and signatures. The pre-loaded 50KB target preset tunes JPEG quantization and sizing to balance file weight against facial clarity.',
      },
      {
        title: 'Crop to Passport Ratio Before 50KB Compression',
        body: 'Removing excess background area via visual cropping leaves more bytes per facial pixel, making a 50KB image appear dramatically clearer.',
      },
      {
        title: 'Privacy for Aadhaar, PAN & Signature Scans',
        body: 'Because ImageTrim has zero backend file upload, identity proofs and handwritten signatures stay exclusively inside your browser memory.',
      },
    ],
    comparisonTable: {
      title: '50KB Portal Photo & Signature Guidelines',
      headers: ['Document Type', 'Recommended Dimensions', 'Target Size', 'Format'],
      rows: [
        ['Passport / Exam Photo', '35×45 mm or 413×531 px', '20 KB – 50 KB', 'JPG'],
        ['Candidate Signature', '140×60 px to 300×120 px', '10 KB – 20 KB', 'JPG'],
        ['Thumb Impression / ID', '300×300 px', 'Under 50 KB', 'JPG'],
      ],
    },
    faqs: [
      {
        q: 'How do I compress a passport photo between 20KB and 50KB?',
        a: 'Use the 50 KB preset for an under-50KB output, or enter 40 KB in Custom Target Size so your photo stays comfortably between 20KB and 50KB.',
      },
      {
        q: 'Which format is accepted when compressing to 50KB?',
        a: 'JPG is universally required by exam and visa portals and gives the highest clarity inside a 50KB budget.',
      },
      {
        q: 'Are my passport photo and signature safe here?',
        a: 'Yes. All processing happens 100% locally in your browser with zero files sent over the internet.',
      },
    ],
    nextSteps: [
      { title: 'Passport Photo Maker', desc: 'Set exact 35x45mm or 2x2 inch dimensions first.', to: '/passport-size-photo-maker', cta: 'Make passport size photo' },
      { title: 'Compress Under 100KB', desc: 'Target a higher 100KB limit for documents.', to: '/compress-image-under-100kb', cta: 'Compress image under 100KB' },
      { title: 'Change Image DPI', desc: 'Embed 200 or 300 DPI print header.', to: '/change-image-dpi', cta: 'Convert image to 300 DPI' },
      { title: 'Remove Background', desc: 'Place portrait on a clean white background.', to: '/remove-background', cta: 'Remove photo background' },
    ],
  },

  resize: {
    heading: 'How Online Image Resizing & Visual Cropping Works',
    directSummary:
      'Resize photos to exact pixel dimensions or switch to Visual Crop to frame a 1:1 square, 16:9 widescreen, or custom cut right in your browser.',
    subUseCases: [
      {
        title: 'Pixel-Exact Scaling vs. Social Media Presets',
        body: 'Enter custom pixel dimensions for web banners and avatars, or apply one-click presets for Instagram Square (1080×1080), Instagram Story (1080×1920), Full HD (1920×1080), Facebook Cover, and Twitter Header.',
      },
      {
        title: 'Avoiding Distortion with Aspect Ratio Lock',
        body: 'Keeping Aspect Ratio Locked recalculates height automatically whenever width changes, ensuring portraits and product photos never look squashed.',
      },
      {
        title: 'When to Crop Before Resizing',
        body: 'If your source photo is 16:9 landscape and you need a 1:1 square thumbnail, crop the frame first so the subject fills the image without stretching.',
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
        q: 'Does resizing an image reduce its file size?',
        a: 'Yes. Reducing pixel dimensions lowers the total pixel count, which makes the exported JPG, PNG, or WebP significantly smaller.',
      },
      {
        q: 'Can I resize PNG images without losing transparency?',
        a: 'Yes. Select PNG or WEBP under Output Format to preserve transparent backgrounds after resizing.',
      },
      {
        q: 'How do I resize an image for a passport or visa form?',
        a: 'Use our dedicated Passport Size Photo Maker mode for pre-calculated 35×45mm and 2×2 inch pixel dimensions at 300 DPI.',
      },
    ],
    nextSteps: [
      { title: 'Visual Crop Tool', desc: 'Cut out borders and frame exact aspect ratios.', to: '/crop-image', cta: 'Crop image online' },
      { title: 'Passport Photo Maker', desc: 'Exact 35x45mm & 2x2 inch dimensions at 300 DPI.', to: '/passport-size-photo-maker', cta: 'Open Passport Photo Maker' },
      { title: 'Compress Image', desc: 'Reduce KB size after resizing pixels.', to: '/compress-image', cta: 'Compress resized image' },
      { title: 'Change Image DPI', desc: 'Embed 300 DPI header for printing.', to: '/change-image-dpi', cta: 'Change image DPI' },
    ],
  },

  crop: {
    heading: 'How Online Image Cropping Works in Your Browser',
    directSummary:
      'Drag, resize, and lock a crop frame (Freehand, 1:1, 16:9, 4:3, or 3:2) over any image directly in your browser, then save cleanly in JPG, PNG, or WebP.',
    subUseCases: [
      {
        title: 'Aspect Ratio Cropping for Profiles & Thumbnails',
        body: 'Lock the crop box to 1:1 for square profile pictures and e-commerce thumbnails, 16:9 for YouTube covers and presentation slides, or 4:3 and 3:2 for standard print framing.',
      },
      {
        title: 'Freehand Trimming of Screenshots & Documents',
        body: 'Switch to Freehand mode to trim browser toolbars, white margins, or sensitive edges from screenshots and scanned PDFs without losing pixel crispness.',
      },
      {
        title: 'Zero Watermark, Lossless Browser Render',
        body: 'Cropping reads pixel coordinates directly from your original image onto a clean HTML5 canvas, preserving native resolution inside the selected area.',
      },
    ],
    comparisonTable: {
      title: 'Common Crop Aspect Ratios & Uses',
      headers: ['Aspect Ratio', 'Orientation', 'Best Used For'],
      rows: [
        ['Freehand', 'Any', 'Screenshots, documents, custom trims'],
        ['1:1', 'Square', 'Profile avatars, Instagram grid, product cards'],
        ['16:9', 'Landscape', 'YouTube thumbnails, hero banners, desktop wallpapers'],
        ['4:3 / 3:2', 'Standard', 'DSLR prints, presentations, photo frames'],
      ],
    },
    faqs: [
      {
        q: 'Does cropping reduce the quality of the remaining area?',
        a: 'No. ImageTrim extracts the exact unscaled pixels from your source image within the crop boundaries.',
      },
      {
        q: 'Can I crop a photo into a square 1:1 ratio?',
        a: 'Yes. Select the 1:1 Square preset inside Visual Crop mode to lock the selection box to equal width and height.',
      },
      {
        q: 'How can I resize or compress the image after cropping?',
        a: 'Use the Resize Image or Compress Image tool right after saving your cropped image to match exact pixel and KB limits.',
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
      'Format 35×45mm (India, UK, Schengen) and 2×2 inch (US, Visa) passport photos at 300 DPI right in your browser, with no files uploaded anywhere.',
    subUseCases: [
      {
        title: 'India, UK, Europe (35×45mm) vs. US Passport (2×2 inch)',
        body: 'At 300 DPI print density, 35×45mm equals 413×531 pixels and 2×2 inches equals 600×600 pixels. Applying these exact presets ensures your photo passes both online form checks and studio printing.',
      },
      {
        title: 'Clean White Background for Official Submissions',
        body: 'If your photo was taken against a cluttered wall, first run it through our AI Background Remover with the pure White background option before resizing to passport dimensions.',
      },
      {
        title: 'Hitting 20KB–50KB Portal File Size Requirements',
        body: 'After downloading your 413×531 px or 600×600 px passport photo, open our Compress to 50KB tool if an exam or passport website caps file size under 50KB.',
      },
    ],
    comparisonTable: {
      title: 'Official Passport & Visa Photo Specifications (300 DPI)',
      headers: ['Country / Document', 'Physical Size', 'Pixel Size @ 300 DPI', 'Common File Limit'],
      rows: [
        ['India / UK / Schengen Passport', '35 × 45 mm', '413 × 531 px', '20 KB – 50 KB'],
        ['US Passport / DS-160 Visa', '2 × 2 inches (51 × 51 mm)', '600 × 600 px', 'Under 240 KB'],
        ['PAN Card / SSC / UPSC Form', '35 × 45 mm / 3.5 × 4.5 cm', '413 × 531 px', '20 KB – 50 KB'],
        ['Stamp Size Photo', '20 × 25 mm', '236 × 295 px', 'Under 50 KB'],
      ],
    },
    faqs: [
      {
        q: 'What pixel size is a 35×45mm passport photo at 300 DPI?',
        a: 'At 300 DPI, a 35×45mm passport photo measures 413 pixels wide by 531 pixels high.',
      },
      {
        q: 'Can I make a 2×2 inch (600×600 px) US visa photo here?',
        a: 'Yes. Click the US Passport 2×2" preset or switch to Visual Crop to frame your head and shoulders cleanly.',
      },
      {
        q: 'How do I make the passport photo background pure white?',
        a: 'Use ImageTrim Remove Background first and select the White background swatch, then resize to passport dimensions here.',
      },
    ],
    nextSteps: [
      { title: 'Compress to 50KB', desc: 'Reduce your passport photo under 50KB for forms.', to: '/compress-image-to-50kb', cta: 'Compress passport photo to 50KB' },
      { title: 'Remove Background', desc: 'Replace clutter with a clean white background.', to: '/remove-background', cta: 'Make white background' },
      { title: 'Change Image DPI', desc: 'Embed official 300 DPI print metadata.', to: '/change-image-dpi', cta: 'Convert passport photo to 300 DPI' },
      { title: 'Crop Image', desc: 'Fine-tune head centering visually.', to: '/crop-image', cta: 'Crop passport portrait' },
    ],
  },

  removeBg: {
    heading: 'How Browser Background Removal Works',
    directSummary:
      'Cut people, products, and logos out of busy backgrounds right inside your browser, then save a transparent PNG or swap in white, blur, or your own background image.',
    subUseCases: [
      {
        title: 'Transparent Cutouts for Products & Designs',
        body: 'Pull products, cars, furniture, and logos onto a transparent background ready for listings, flyers, Figma, Canva, or slides.',
      },
      {
        title: 'White, Shadow, Blur, or Custom Backdrops',
        body: 'Switch between Transparent, Pure White, Black, Studio Shadow, Blur, or your own background photo in one click without processing the image again.',
      },
      {
        title: 'Quick Touch-Up Brushes',
        body: 'Use the Erase and Restore brushes alongside the Split View slider to tidy fine edges like hair, spokes, or glass.',
      },
    ],
    comparisonTable: {
      title: 'Background Output Options & Best Formats',
      headers: ['Background Mode', 'Export Format', 'Ideal Use Case'],
      rows: [
        ['Transparent', 'PNG (with Alpha)', 'Logos, stickers, graphic design, overlays'],
        ['Pure White (#FFFFFF)', 'JPG / PNG', 'Passport photos, Amazon/Flipkart product listings'],
        ['Studio Shadow', 'JPG', 'Product mockups, pitch decks, catalogs'],
        ['Custom Color', 'JPG', 'Social avatars, brand banners, ID cards'],
      ],
    },
    faqs: [
      {
        q: 'Are my photos sent to a server to remove the background?',
        a: 'No. Your browser downloads the cutout model the first time you run it and processes every photo locally on your own device.',
      },
      {
        q: 'How can I fix small missed spots around edges?',
        a: 'Select the Erase Brush or Restore Brush in the toolbar above the preview canvas to paint refinements directly on the cutout.',
      },
      {
        q: 'What file format gives a transparent background?',
        a: 'Choose Transparent mode; ImageTrim exports a full-resolution lossless PNG preserving the alpha channel.',
      },
    ],
    nextSteps: [
      { title: 'Compress Output PNG/JPG', desc: 'Shrink cutout file size for fast web loading.', to: '/compress-image', cta: 'Compress cutout image' },
      { title: 'Passport Photo Maker', desc: 'Size a white-background portrait for ID forms.', to: '/passport-size-photo-maker', cta: 'Make passport size photo' },
      { title: 'PNG to JPG Converter', desc: 'Flatten transparent PNG onto white JPG.', to: '/png-to-jpg-converter', cta: 'Convert PNG to JPG' },
      { title: 'Resize & Crop', desc: 'Trim extra transparent canvas padding.', to: '/crop-image', cta: 'Crop cutout margins' },
    ],
  },

  convert: {
    heading: 'How Browser Format Conversion Works',
    directSummary:
      'Switch between JPG, PNG, WebP, AVIF, SVG, PDF, BMP, and TIFF right inside your browser, check the converted file size first, and download cleanly with nothing uploaded.',
    subUseCases: [
      {
        title: 'Modern Web Formats: WebP & AVIF vs. Legacy JPG',
        body: 'WebP and AVIF deliver 25–50% smaller files than JPG at equivalent visual quality, boosting website Core Web Vitals and page speed while keeping sharp detail.',
      },
      {
        title: 'Transparency Handling: PNG/WebP to JPG',
        body: 'Because JPG does not support alpha transparency, ImageTrim automatically composites transparent areas onto a clean white background during conversion.',
      },
      {
        title: 'Vector Container (SVG) & Single-Page PDF Export',
        body: 'Wrap any raster image cleanly into a portable PDF document or scalable SVG container in one click.',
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
        q: 'Which format is best for fast websites: JPG, PNG, or WebP?',
        a: 'WebP is the best general choice for websites because it supports transparency and produces 25–35% smaller files than JPG and PNG.',
      },
      {
        q: 'Does converting PNG to JPG keep transparent backgrounds?',
        a: 'No. The JPG standard does not support transparency, so ImageTrim fills transparent pixels with clean white instead of black artifacts.',
      },
      {
        q: 'Can I convert multiple images at the same time?',
        a: 'Yes. Use our Bulk Image Converter to transform up to 50 images simultaneously and download them in one ZIP archive.',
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
      'Turn heavy JPG photos into smaller WebP files right in your browser, check the output size beforehand, and save 25% to 40% file weight with clean visual detail.',
    subUseCases: [
      {
        title: 'Improving Core Web Vitals & LCP Speed',
        body: 'Replacing large JPG hero banners and product photos with WebP directly reduces Largest Contentful Paint (LCP) and improves Google PageSpeed scores.',
      },
      {
        title: 'Choosing Optimal WebP Quality (75%–90%)',
        body: 'Setting quality between 80% and 90% delivers crisp photographic texture at a fraction of the original JPG size. Use the Preview button to inspect estimated KB before saving.',
      },
      {
        title: 'Batch Converting Entire Photo Folders to WebP',
        body: 'Need to convert dozens of blog or catalog JPGs at once? Switch to Bulk Image Converter to process up to 50 files into WebP inside a single ZIP download.',
      },
    ],
    comparisonTable: {
      title: 'JPG vs. WebP Comparison',
      headers: ['Metric', 'JPG / JPEG', 'WebP'],
      rows: [
        ['Typical Size Reduction', 'Baseline (100%)', '25% – 40% smaller at equal quality'],
        ['Transparency Support', 'No', 'Yes (8-bit alpha)'],
        ['Browser Support', '100% Universal', '97%+ All Modern Browsers'],
        ['Best For', 'Email, legacy forms, print', 'Websites, blogs, e-commerce, Core Web Vitals'],
      ],
    },
    faqs: [
      {
        q: 'How much smaller is WebP compared to JPG?',
        a: 'WebP files are typically 25% to 35% smaller than JPG files at equivalent visual quality.',
      },
      {
        q: 'Can I preview the estimated WebP file size before downloading?',
        a: 'Yes. Click the Preview button to inspect the rendered WebP image and its estimated output size in KB or MB.',
      },
      {
        q: 'Does JPG to WebP conversion add any watermark?',
        a: 'No. All converted WebP files are 100% watermark-free with no signup required.',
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
      'Convert large PNG files into lighter JPG photos right in your browser. Any transparent areas automatically fill with clean white instead of turning black.',
    subUseCases: [
      {
        title: 'Clean White Flattening for Transparent PNGs',
        body: 'Converting a transparent PNG logo or cutout to JPG often leaves ugly black patches in naive tools. ImageTrim paints a pure white canvas layer behind your PNG before encoding.',
      },
      {
        title: 'Shrinking Oversized Screenshots & Phone Exports',
        body: 'iPhone and desktop screenshots saved as PNG often weigh 2–5 MB. Converting them to JPG at 85–92% quality typically cuts file size by 70–85% instantly.',
      },
      {
        title: 'Preparing Files for Forms Requiring .jpg Only',
        body: 'Government portals, KYC uploads, and older CMS systems frequently reject `.png` extensions. Convert to standard `.jpg` in one click.',
      },
    ],
    comparisonTable: {
      title: 'PNG vs. JPG Conversion Quick Guide',
      headers: ['Feature', 'PNG Source', 'JPG Output'],
      rows: [
        ['File Weight for Photos', 'Large (Lossless)', 'Up to 80% smaller'],
        ['Transparent Background', 'Alpha channel', 'Automatically filled with #FFFFFF white'],
        ['Form & Portal Acceptance', 'Sometimes restricted', '100% Accepted everywhere'],
      ],
    },
    faqs: [
      {
        q: 'Why does converting PNG to JPG make the file much smaller?',
        a: 'PNG stores uncompressed or lossless pixel data, whereas JPG uses efficient perceptual compression ideal for photos and screenshots.',
      },
      {
        q: 'What happens to transparent areas when converting PNG to JPG?',
        a: 'ImageTrim automatically fills transparent pixels with pure white (#ffffff) so your output never turns black.',
      },
      {
        q: 'Can I compress the resulting JPG under 100KB or 50KB?',
        a: 'Yes. Open Smart Compress or Compress Under 100KB after converting if you need to meet a strict KB upload limit.',
      },
    ],
    nextSteps: [
      { title: 'Compress Under 100KB', desc: 'Shrink your converted JPG under 100KB.', to: '/compress-image-under-100kb', cta: 'Compress JPG under 100KB' },
      { title: 'JPG to WebP Converter', desc: 'Convert JPG to WebP for even lighter web pages.', to: '/jpg-to-webp-converter', cta: 'Convert JPG to WebP' },
      { title: 'Remove Background', desc: 'Need a transparent PNG instead? Remove background.', to: '/remove-background', cta: 'Create transparent PNG' },
      { title: 'All Format Presets', desc: 'Convert between AVIF, SVG, PDF, and BMP.', to: '/image-converter', cta: 'Open Image Converter' },
    ],
  },

  pdf: {
    heading: 'How Browser Image-to-PDF & PDF Tools Work',
    directSummary:
      'Turn photos into a clean PDF, shrink large PDF files with a custom size slider, pull out pages as JPG or PNG images, merge files, or split a PDF right on your device.',
    subUseCases: [
      {
        title: 'Combining JPG & PNG Scans into One PDF',
        body: 'Select multiple images, pick A4, A3, or US Letter size, choose Portrait or Landscape orientation, and package every image neatly onto its own PDF page.',
      },
      {
        title: 'Target-Accurate PDF Compression Slider',
        body: 'Drag the custom reduction slider (10%–90%) or pick a Quick Target Limit like Under 150 KB, 300 KB, or 500 KB. ImageTrim adapts resolution and stream packing per page to hit your target closely.',
      },
      {
        title: 'Merging, Splitting & Extracting PDF Pages Offline',
        body: 'Combine multi-part assignments with Merge PDF, break large booklets into single-page PDFs with Split PDF, or extract high-res page images as a ZIP archive.',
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
        q: 'Are my confidential PDFs uploaded to a server?',
        a: 'No. All PDF rendering, merging, splitting, and compression executes locally in your browser using pdf-lib, jsPDF, and PDF.js.',
      },
      {
        q: 'How does the custom PDF compression slider match my target KB?',
        a: 'ImageTrim runs a binary search over page JPEG quality and resolution scale against your chosen target byte budget so the downloaded PDF closely matches the estimate.',
      },
      {
        q: 'Can I turn multiple JPG photos into a single A4 PDF?',
        a: 'Yes. Select the Images to PDF tab, upload your images together, choose A4 page size, and click Execute.',
      },
    ],
    nextSteps: [
      { title: 'Change Image DPI', desc: 'Upgrade scan DPI to 300 DPI before creating PDF.', to: '/change-image-dpi', cta: 'Set 300 DPI for print' },
      { title: 'Compress Images First', desc: 'Optimize photos before embedding into PDFs.', to: '/compress-image', cta: 'Compress images online' },
      { title: 'Bulk Image Converter', desc: 'Convert up to 50 photos into JPG/PNG ZIP.', to: '/bulk-image-converter', cta: 'Open Bulk Converter' },
      { title: 'Resize & Crop Scans', desc: 'Trim margins from scanned pages first.', to: '/crop-image', cta: 'Crop scanned images' },
    ],
  },

  dpi: {
    heading: 'How Image DPI Conversion & Print Quality Works',
    directSummary:
      'Check an image’s real DPI tag, write 200, 300, or 600 DPI print headers directly in your browser, sharpen details, or upscale small photos for printing.',
    subUseCases: [
      {
        title: 'Why 300 DPI Is Required for Printing & Portals',
        body: 'Most smartphone and web images default to 72 or 96 DPI. Commercial printers, book publishers, and official document portals require 300 DPI (or 600 DPI for archival prints) so physical inches match crisp dot density.',
      },
      {
        title: 'Header Metadata Embedding vs. Pixel Resampling',
        body: 'Header-only embedding updates the JFIF/PNG DPI tag losslessly without altering pixel counts. Resampling scales canvas pixels proportionally when you need larger physical print dimensions.',
      },
      {
        title: 'Increase Image Quality & Super Resolution (2×–4×)',
        body: 'Use the Increase Quality tab for interactive sharpness, contrast, and vibrance tuning with a split before/after slider, or upscale low-res graphics 2×–4× at 300 DPI.',
      },
    ],
    comparisonTable: {
      title: 'DPI Resolution Reference Standards',
      headers: ['DPI Value', 'Standard Application', 'Pixels Needed for 4×6" Print'],
      rows: [
        ['72 / 96 DPI', 'Screens, websites, social media', '288 × 432 px (not for print)'],
        ['200 DPI', 'Office documents, ID portal scans', '800 × 1200 px'],
        ['300 DPI', 'Commercial printing, passports, magazines', '1200 × 1800 px'],
        ['600 DPI', 'Archival scans, line art, professional photo labs', '2400 × 3600 px'],
      ],
    },
    faqs: [
      {
        q: 'Does changing DPI to 300 verify in Windows Properties and Photoshop?',
        a: 'Yes. ImageTrim writes genuine JFIF APP0 density markers for JPG and pHYs chunks for PNG so desktop software reads 300 DPI accurately.',
      },
      {
        q: 'Can I check the current DPI of an image before converting?',
        a: 'Yes. Switching to the Check Image DPI tab immediately inspects your uploaded file headers and displays horizontal/vertical DPI plus physical print dimensions.',
      },
      {
        q: 'Which DPI should I choose for passport photos and official documents?',
        a: 'Choose 300 DPI for passport photos and studio prints, or 200 DPI when required by specific document upload portals.',
      },
    ],
    nextSteps: [
      { title: 'Passport Photo Maker', desc: 'Size 35x45mm & 2x2 inch photos at 300 DPI.', to: '/passport-size-photo-maker', cta: 'Create 300 DPI passport photo' },
      { title: 'Compress to 50KB', desc: 'Keep 300 DPI prints under strict KB limits.', to: '/compress-image-to-50kb', cta: 'Compress photo to 50KB' },
      { title: 'Image to PDF', desc: 'Package high-DPI scans into clean PDF files.', to: '/image-to-pdf', cta: 'Convert scans to PDF' },
      { title: 'Resize Dimensions', desc: 'Adjust exact pixel width and height.', to: '/resize-image', cta: 'Resize image pixels' },
    ],
  },

  watermark: {
    heading: 'How to Add Watermarks to Photos Online',
    directSummary:
      'Stamp custom text or a brand logo onto JPG, PNG, and WebP images right in your browser, with controls for size, color, opacity, 9-grid placement, and tiled patterns.',
    subUseCases: [
      {
        title: '9-Point Corner & Center Branding',
        body: 'Place subtle copyright signatures, studio names, or social handles cleanly into any of nine preset anchor points without distracting from the focal subject.',
      },
      {
        title: 'Tiled Diagonal Watermarks for Proofing & Documents',
        body: 'Switch Display Style to Tiled Pattern to stamp repeated diagonal text across ID proofs ("FOR KYC ONLY") or photography client previews.',
      },
    ],
    comparisonTable: {
      title: 'Recommended Watermark Presets by Use Case',
      headers: ['Use Case', 'Display Style', 'Opacity', 'Recommended Placement'],
      rows: [
        ['Photography Client Proof', 'Tiled Pattern', '20% – 35%', 'Full canvas repeat'],
        ['Social Media Brand Tag', 'Single Position', '65% – 85%', 'Bottom Right or Bottom Left'],
        ['ID / KYC Document Masking', 'Tiled Pattern', '35% – 50%', 'Diagonal across full page'],
      ],
    },
    faqs: [
      {
        q: 'Does ImageTrim add its own watermark when I watermark my image?',
        a: 'No. Only the exact text you configure appears on your downloaded image.',
      },
      {
        q: 'Can I cover the entire image with repeated watermark text?',
        a: 'Yes. Select Tiled Pattern (Repeated) under Display Style to automatically generate a clean diagonal overlay grid.',
      },
      {
        q: 'Are watermarked images processed privately?',
        a: 'Yes. Watermark rendering executes locally on your browser canvas with zero server uploads.',
      },
    ],
    nextSteps: [
      { title: 'Resize Image', desc: 'Resize watermarked proofs for client web sharing.', to: '/resize-image', cta: 'Resize watermarked photo' },
      { title: 'Compress Image', desc: 'Shrink file size before emailing proofs.', to: '/compress-image', cta: 'Compress image size' },
      { title: 'Rotate & Flip', desc: 'Fix sideways orientation before watermarking.', to: '/rotate-image', cta: 'Rotate photo orientation' },
      { title: 'Image to PDF', desc: 'Export watermarked ID proofs as PDF.', to: '/image-to-pdf', cta: 'Save image as PDF' },
    ],
  },

  rotate: {
    heading: 'How Browser Rotation, Straightening & Flipping Works',
    directSummary:
      'Turn sideways photos 90°, 180°, or 270°, straighten tilted horizons, or mirror flip selfies right inside your browser with one click.',
    subUseCases: [
      {
        title: 'Fixing Sideways Mobile Camera Orientation',
        body: 'Some portals strip EXIF orientation flags and display portrait photos sideways. Re-rendering pixels cleanly at 90° or 270° permanently bakes the upright orientation into the image file.',
      },
      {
        title: 'Mirroring Selfies & Text Reversal Fixes',
        body: 'Use Flip Horizontal to un-mirror front-camera selfies so shirt logos, signboards, and whiteboard notes read normally from left to right.',
      },
    ],
    comparisonTable: {
      title: 'Quick Transform Actions Reference',
      headers: ['Action', 'Result', 'Common Use Case'],
      rows: [
        ['90° Right / Left', 'Quarter-turn clockwise or counter-clockwise', 'Fixing landscape vs. portrait camera orientation'],
        ['180° Invert', 'Upside-down turn', 'Correcting inverted document scans'],
        ['Flip H (Horizontal)', 'Left-to-right mirror', 'Un-mirroring webcam or selfie photos'],
        ['Flip V (Vertical)', 'Top-to-bottom reflection', 'Creating artistic reflections or correcting upside-down mirrors'],
      ],
    },
    faqs: [
      {
        q: 'Will rotating an image 90 degrees permanently save the upright view?',
        a: 'Yes. Unlike metadata-only tools, ImageTrim transforms the actual pixel matrix so the downloaded image stays upright in every viewer and portal.',
      },
      {
        q: 'Can I combine rotation and horizontal flip before downloading?',
        a: 'Yes. You can stack 90°/180°/270° rotations with horizontal or vertical flips and preview live before saving.',
      },
      {
        q: 'Which formats can I save rotated images in?',
        a: 'You can save your transformed image as JPG, PNG, or WebP directly in your browser.',
      },
    ],
    nextSteps: [
      { title: 'Crop Image', desc: 'Trim edges after straightening orientation.', to: '/crop-image', cta: 'Crop rotated image' },
      { title: 'Watermark Image', desc: 'Add copyright text after fixing alignment.', to: '/watermark-image', cta: 'Add watermark to photo' },
      { title: 'Compress Image', desc: 'Reduce file size after rotating.', to: '/compress-image', cta: 'Compress rotated photo' },
      { title: 'Resize Dimensions', desc: 'Scale exact width and height.', to: '/resize-image', cta: 'Resize image pixels' },
    ],
  },

  base64: {
    heading: 'How Image to Base64 Encoding & Decoding Works',
    directSummary:
      'Convert PNG, JPG, WebP, and SVG images into copy-ready Base64 Data URI strings, or paste Base64 text back in to preview and download it as a regular image file.',
    subUseCases: [
      {
        title: 'Inline HTML, CSS & React Embedding',
        body: 'Eliminate extra HTTP requests for tiny icons, email signatures, and single-file HTML templates by embedding `data:image/...;base64,...` strings directly in `<img>` tags or CSS `url()`.',
      },
      {
        title: 'Debugging & Recovering Images from API JSON Payloads',
        body: 'Paste any raw Base64 string or Data URI into the Base64 → Image decoder to preview the visual asset and download it back as a real image file.',
      },
    ],
    comparisonTable: {
      title: 'Base64 Size & Usage Considerations',
      headers: ['Asset Size', 'Recommended Approach', 'Why'],
      rows: [
        ['Under 5 KB (Icons, SVGs)', 'Inline Base64 Data URI', 'Saves an extra network round-trip'],
        ['5 KB – 50 KB', 'Case-by-case / Email templates', 'Base64 adds ~33% text overhead'],
        ['Over 50 KB (Photos)', 'External WebP / JPG file', 'Avoids bloating HTML/CSS and keeps browser cache fast'],
      ],
    },
    faqs: [
      {
        q: 'Does Base64 encoding increase the size of an image?',
        a: 'Yes. Base64 text encoding adds approximately 33% size overhead compared to the binary image file, so converting to WebP or compressing first is helpful.',
      },
      {
        q: 'Can I paste a raw Base64 string without the data:image/png;base64 prefix?',
        a: 'Yes. ImageTrim accepts both full Data URIs and raw Base64 character strings in the decoder.',
      },
      {
        q: 'Are encoded developer assets kept private?',
        a: 'Yes. Encoding and decoding happen 100% locally in browser memory.',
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
      'Drop up to 50 images at once, convert them all to JPG, PNG, WebP, or BMP right in your browser, and download the finished batch in a single ZIP file.',
    subUseCases: [
      {
        title: 'Batch Converting Product Catalogs & Blog Galleries',
        body: 'Drop an entire folder of mixed PNG, AVIF, and JPG files, select WebP or JPG, adjust batch quality once, and export uniform web-ready assets in one ZIP.',
      },
      {
        title: 'Client-Side Progress Tracking Without Upload Queues',
        body: 'Because no files are uploaded over the internet, batch conversion starts immediately with real-time percentage progress and zero file-count paywalls.',
      },
    ],
    comparisonTable: {
      title: 'Bulk Image Processing Limits & Outputs',
      headers: ['Parameter', 'Specification'],
      rows: [
        ['Maximum Batch Size', 'Up to 50 images per ZIP batch'],
        ['Accepted Input Formats', 'JPG, PNG, WebP, AVIF, BMP, TIFF, SVG'],
        ['Output Formats', 'JPG, PNG, WebP, BMP (packaged in .zip)'],
        ['Server Upload Required', 'None (100% local browser processing)'],
      ],
    },
    faqs: [
      {
        q: 'How many images can I convert in one batch?',
        a: 'You can drop and convert up to 50 images at a time, then download them together in a single ZIP archive.',
      },
      {
        q: 'Is there any file size limit or watermark on bulk exports?',
        a: 'No watermarks are ever added, and there is no signup required.',
      },
      {
        q: 'Which format is best for bulk website optimization?',
        a: 'Select WEBP at 80–85% quality to maximize page speed while keeping sharp photo fidelity across your batch.',
      },
    ],
    nextSteps: [
      { title: 'JPG to WebP Single', desc: 'Fine-tune single hero images with live size preview.', to: '/jpg-to-webp-converter', cta: 'Convert JPG to WebP' },
      { title: 'Image to PDF', desc: 'Combine multiple images into a single PDF instead of ZIP.', to: '/image-to-pdf', cta: 'Merge images into PDF' },
      { title: 'Smart Compress', desc: 'Hit exact KB limits on individual photos.', to: '/compress-image', cta: 'Compress to exact KB' },
      { title: 'All Format Converter', desc: 'Export single files to AVIF or SVG.', to: '/image-converter', cta: 'Open Image Converter' },
    ],
  },

  workYourWay: {
    heading: 'How ImageTrim Everyday Workflows Work',
    directSummary:
      'Keep your document, phone, and batch tasks simple in one browser tab: build or shrink PDFs, edit photos on mobile, and convert folders into ZIPs right on your device.',
    subUseCases: [
      {
        title: 'Document Mode for PDF Creation & Compression',
        body: 'Turn photos into formatted A4 PDFs, reduce multi-page PDF sizes with custom targets, and extract page images cleanly.',
      },
      {
        title: 'Responsive Touch Editing on Any Mobile Browser',
        body: 'Every tool scales cleanly for iOS Safari and Android Chrome so you can shrink, crop, and convert photos directly on your phone.',
      },
    ],
    comparisonTable: {
      title: 'ImageTrim Workflow Summary',
      headers: ['Workflow Mode', 'Core Tools', 'Primary Output'],
      rows: [
        ['Document Mode', 'Images to PDF, Compress PDF, Merge & Split', 'PDF / Extracted Page Images'],
        ['Mobile Quick Edit', 'Compress Under 100KB, Passport Maker, Rotate', 'Form-ready JPG / PNG'],
        ['Developer & Batch', 'Bulk Converter (50 files), Base64 Encoder', 'ZIP Archive / Data URI'],
      ],
    },
    faqs: [
      {
        q: 'Do ImageTrim workflows require installing a desktop or mobile app?',
        a: 'No. Every tool runs natively in modern desktop and mobile web browsers with zero installation.',
      },
      {
        q: 'Is my data shared between tools on a remote server?',
        a: 'Never. All processing stays strictly in your browser tab.',
      },
    ],
    nextSteps: [
      { title: 'PDF Power Suite', desc: 'Compress, convert, merge, and split PDFs.', to: '/image-to-pdf', cta: 'Open Image to PDF Suite' },
      { title: 'Smart Compress', desc: 'Compress JPG, PNG, and WebP to exact KB.', to: '/compress-image', cta: 'Compress image online' },
      { title: 'Bulk Converter', desc: 'Batch process up to 50 images into ZIP.', to: '/bulk-image-converter', cta: 'Open Bulk Image Converter' },
      { title: 'Base64 Tool', desc: 'Encode and decode image Data URIs.', to: '/image-to-base64', cta: 'Convert image to Base64' },
    ],
  },
};

