export interface SeoPage {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  keyword: string;
  toolPath: string;
  toolComponent: string;
  introduction: string;
  whenToUse?: string;
  howToUse: { step: string; detail: string }[];
  features: string[];
  faqs: { question: string; answer: string }[];
  relatedTools: { name: string; path: string }[];
  relatedSeoPages: { name: string; path: string }[];
}

export const seoPages: Record<string, SeoPage> = {
  "compress-image-to-20kb": {
    slug: "compress-image-to-20kb",
    title: "Compress Image to 20KB Online Free",
    metaTitle: "Compress Image to 20KB – Free Online Tool | ToolsFlow",
    metaDescription: "Compress any image to 20KB or less online for free. Reduce JPG, PNG, WEBP file size instantly. No signup, no watermarks. Fast and secure.",
    keyword: "compress image to 20kb",
    toolPath: "/image-compressor",
    toolComponent: "image-compressor",
    introduction: `Need to compress an image to 20KB or less? Whether you're uploading a photo to a government form, online application, or any portal with strict file size limits, our free image compressor can help. Many official websites, exam registration portals, and job application forms require photos under 20KB. Manually adjusting quality in image editors is time-consuming and confusing. Our tool lets you reduce any image to 20KB in seconds — just upload, adjust the quality slider, and download. All processing happens in your browser, so your images stay completely private. No signup, no watermarks, no limits.`,
    howToUse: [
      { step: "Upload your image", detail: "Click the upload area or drag and drop your JPG, PNG, or WEBP image." },
      { step: "Set quality to low", detail: "Use the quality slider and set it between 10–30% to achieve a file size under 20KB." },
      { step: "Check the compressed size", detail: "The result section shows the compressed file size. Re-adjust quality if needed." },
      { step: "Download the result", detail: "Click 'Download Compressed Image' to save the file under 20KB." }
    ],
    features: [
      "Compress images to exactly 20KB or less",
      "Supports JPG, PNG, and WEBP formats",
      "Adjustable quality slider for precise control",
      "100% free — no signup or watermarks",
      "Files never leave your browser — fully private",
      "Works on mobile, tablet, and desktop"
    ],
    faqs: [
      { question: "Can I compress any image to exactly 20KB?", answer: "Yes! Use the quality slider to lower the compression level. Most images can be reduced to under 20KB by setting quality between 10–30%." },
      { question: "Is this tool free to use?", answer: "Absolutely. Our image compressor is 100% free with no limits, watermarks, or signup required." },
      { question: "Is my image safe?", answer: "Yes. All compression happens locally in your browser. Your images are never uploaded to any server." },
      { question: "Can I use this on my phone?", answer: "Yes. The tool is fully responsive and works perfectly on all mobile devices." },
      { question: "Which image formats are supported?", answer: "We support JPG, PNG, and WEBP — the most common image formats used online." }
    ],
    relatedTools: [
      { name: "Image Compressor", path: "/image-compressor" },
      { name: "Image Resizer", path: "/image-resizer" },
      { name: "Background Remover", path: "/background-remover" },
      { name: "JPG to PDF", path: "/jpg-to-pdf" },
      { name: "PDF to JPG", path: "/pdf-to-jpg" }
    ],
    relatedSeoPages: [
      { name: "Compress Image to 50KB", path: "/compress-image-to-50kb" },
      { name: "Image Compressor for Online Forms", path: "/image-compressor-for-online-forms" },
      { name: "Reduce Image Size Without Losing Quality", path: "/reduce-image-size-without-losing-quality" }
    ]
  },
  "compress-image-to-50kb": {
    slug: "compress-image-to-50kb",
    title: "Compress Image to 50KB Online Free",
    metaTitle: "Compress Image to 50KB – Free Online Tool | ToolsFlow",
    metaDescription: "Compress any image to 50KB or under online for free. Supports JPG, PNG, WEBP. No signup needed. Fast, secure, browser-based compression.",
    keyword: "compress image to 50kb",
    toolPath: "/image-compressor",
    toolComponent: "image-compressor",
    introduction: `Looking to compress an image to 50KB? Many websites, email attachments, and online portals require images under 50KB. Our free online image compressor makes it effortless to reduce your photos to the exact size you need. Simply upload your image, adjust the quality slider, and download the compressed file in seconds. The tool supports JPG, PNG, and WEBP formats and works entirely in your browser — your files are never uploaded to any server. Whether you're preparing passport-size photos, uploading documents, or optimizing images for the web, our compressor delivers fast, high-quality results every time.`,
    howToUse: [
      { step: "Upload your image", detail: "Click the upload area or drag and drop your image file." },
      { step: "Adjust the quality slider", detail: "Set quality between 30–50% to target a 50KB file size." },
      { step: "Check compressed size", detail: "Review the result to ensure the file is under 50KB." },
      { step: "Download your image", detail: "Click 'Download Compressed Image' to save the optimized file." }
    ],
    features: [
      "Compress images to 50KB or less",
      "Supports JPG, PNG, and WEBP",
      "Adjustable quality for precise control",
      "100% free with no watermarks",
      "Browser-based — files stay private",
      "Works on all devices"
    ],
    faqs: [
      { question: "How do I compress an image to exactly 50KB?", answer: "Upload your image and use the quality slider. Set it to around 30–50% depending on the original size. Re-adjust until the output shows 50KB or less." },
      { question: "Is this tool free?", answer: "Yes, completely free with no signup, no watermarks, and unlimited usage." },
      { question: "Will my image quality be affected?", answer: "There will be some quality reduction, but at 40–50% quality most images still look great. Adjust the slider to find your preferred balance." },
      { question: "Can I use this on mobile?", answer: "Yes! The tool is fully responsive and works on smartphones and tablets." }
    ],
    relatedTools: [
      { name: "Image Compressor", path: "/image-compressor" },
      { name: "Image Resizer", path: "/image-resizer" },
      { name: "JPG to PDF", path: "/jpg-to-pdf" },
      { name: "Background Remover", path: "/background-remover" }
    ],
    relatedSeoPages: [
      { name: "Compress Image to 20KB", path: "/compress-image-to-20kb" },
      { name: "Image Compressor for Online Forms", path: "/image-compressor-for-online-forms" },
      { name: "Reduce Image Size Without Losing Quality", path: "/reduce-image-size-without-losing-quality" }
    ]
  },
  "passport-size-photo-maker-india": {
    slug: "passport-size-photo-maker-india",
    title: "Passport Size Photo Maker India – Online Free",
    metaTitle: "Passport Size Photo Maker India – Free Online Tool | ToolsFlow",
    metaDescription: "Create passport size photos for Indian documents online for free. Resize images to 3.5x4.5 cm or 2x2 inches. No software needed.",
    keyword: "passport size photo maker india",
    toolPath: "/image-resizer",
    toolComponent: "image-resizer",
    introduction: `Need a passport-size photo for an Indian visa, Aadhaar card, PAN card, or government form? Our free online passport size photo maker lets you resize any image to the standard Indian passport photo dimensions (3.5 cm × 4.5 cm or 413 × 531 pixels) in seconds. No need to visit a photo studio or install software — simply upload your photo, set the dimensions, and download the result. The tool supports JPG, PNG, and WEBP formats. It works on all devices including smartphones, making it perfect for last-minute applications. All processing is done in your browser, ensuring your photos remain completely private.`,
    whenToUse: `Use this workflow when an application asks for a photograph in specific pixel dimensions and you already have a clear, correctly framed source image. Check the current instructions from the relevant passport, visa, exam, or government portal before resizing: required dimensions, background, face position, file format, and file-size limits can differ. Resizing changes the pixel dimensions but does not crop, retouch, or certify that a photo meets official rules. If the source framing is unsuitable, prepare a better crop first and review the downloaded image before submitting it.`,
    howToUse: [
      { step: "Upload your photo", detail: "Click the upload area and select a clear, front-facing photo." },
      { step: "Set dimensions", detail: "Enter width as 413 pixels and height as 531 pixels (standard Indian passport size)." },
      { step: "Preview the result", detail: "Check that your face is centered and the proportions look correct." },
      { step: "Download", detail: "Click 'Download Resized Image' to save your passport-size photo." }
    ],
    features: [
      "Resize to Indian passport photo dimensions (3.5×4.5 cm)",
      "Supports JPG, PNG, and WEBP formats",
      "Instant processing — no waiting",
      "100% free with no watermarks",
      "Works on mobile — resize photos from your phone",
      "Private — images never leave your browser"
    ],
    faqs: [
      { question: "What is the standard Indian passport photo size?", answer: "The standard size is 3.5 cm × 4.5 cm, which translates to 413 × 531 pixels at 300 DPI." },
      { question: "Can I use this for Aadhaar or PAN card photos?", answer: "Yes! The passport size is commonly accepted for Aadhaar, PAN, voter ID, and most Indian government documents." },
      { question: "Do I need to crop the photo first?", answer: "It's recommended to crop your photo to a head-and-shoulders view before resizing for best results." },
      { question: "Is this tool free?", answer: "Yes, completely free with no limits or watermarks." },
      { question: "Can I make multiple photos at once?", answer: "Currently the tool processes one image at a time. Upload each photo individually for best results." },
      { question: "Will resizing change the background or crop my face?", answer: "No. Resizing changes pixel dimensions, but it does not change the background or choose a new crop. Frame the photo beforehand and check the portal's rules." },
      { question: "Are 413 × 531 pixels accepted by every Indian application?", answer: "No single size is guaranteed for every service. Confirm the current image dimensions and other photo requirements with the specific application portal." }
    ],
    relatedTools: [
      { name: "Image Resizer", path: "/image-resizer" },
      { name: "Image Compressor", path: "/image-compressor" },
      { name: "Background Remover", path: "/background-remover" },
      { name: "JPG to PDF", path: "/jpg-to-pdf" }
    ],
    relatedSeoPages: [
      { name: "Signature Resize Online", path: "/signature-resize-online" },
      { name: "Resize Image for WhatsApp DP", path: "/resize-image-for-whatsapp-dp" },
      { name: "Compress Image to 20KB", path: "/compress-image-to-20kb" }
    ]
  },
  "signature-resize-online": {
    slug: "signature-resize-online",
    title: "Signature Resize Online Free",
    metaTitle: "Signature Resize Online – Free Tool | ToolsFlow",
    metaDescription: "Resize your signature image online for free. Perfect for government forms, exam applications, and official documents. No software needed.",
    keyword: "signature resize online",
    toolPath: "/image-resizer",
    toolComponent: "image-resizer",
    introduction: `Need to resize your signature for an online application or government form? Many official portals require signature images in specific dimensions (like 140×60 pixels) and under a certain file size. Our free online signature resize tool makes this easy — upload your signature image, set the required dimensions, and download the resized version instantly. The tool supports JPG, PNG, and WEBP formats and works on all devices. Whether you're applying for a government exam, filling out an online form, or submitting documents digitally, this tool ensures your signature meets the exact specifications required. All processing is done in your browser for complete privacy.`,
    whenToUse: `Use the resizer after scanning or photographing your signature when an exam, recruitment, or other application portal specifies exact pixel dimensions. Read that portal's instructions first and record its width, height, file type, and maximum size. A common size shown in examples is not a universal standard. Use a dark, legible signature on a clean background, preserve its proportions where possible, and inspect the output at full size. If the form also sets a byte limit, use a separate compression step and check the final file before upload.`,
    howToUse: [
      { step: "Upload your signature", detail: "Click the upload area and select your scanned signature image." },
      { step: "Enter required dimensions", detail: "Set width and height as required by the form (e.g., 140×60 pixels)." },
      { step: "Preview the result", detail: "Check that the signature is clear and properly proportioned." },
      { step: "Download", detail: "Click 'Download Resized Image' to save the resized signature." }
    ],
    features: [
      "Resize signatures to exact pixel dimensions",
      "Supports JPG, PNG, and WEBP",
      "Instant download — no waiting",
      "100% free with no watermarks",
      "Works on mobile and desktop",
      "Private — images stay in your browser"
    ],
    faqs: [
      { question: "What size should my signature be?", answer: "Common sizes are 140×60 pixels for many Indian government forms. Check the specific requirements of the portal you're applying to." },
      { question: "Can I also compress the signature?", answer: "Yes! After resizing, use our Image Compressor to reduce the file size if needed." },
      { question: "What format should my signature be in?", answer: "Most portals accept JPG or PNG. PNG is preferred if your signature has a transparent background." },
      { question: "Is this free to use?", answer: "Yes, completely free with no limits." },
      { question: "Will resizing also reduce the signature file size?", answer: "Not necessarily. Resizing changes dimensions. If the portal has a file-size limit, compress the result separately and check the downloaded size." },
      { question: "How do I avoid a stretched signature?", answer: "Keep the aspect ratio when possible and use a clean, well-lit scan. Inspect the downloaded image at full size before uploading it." }
    ],
    relatedTools: [
      { name: "Image Resizer", path: "/image-resizer" },
      { name: "Image Compressor", path: "/image-compressor" },
      { name: "Background Remover", path: "/background-remover" },
      { name: "JPG to PDF", path: "/jpg-to-pdf" }
    ],
    relatedSeoPages: [
      { name: "Passport Size Photo Maker India", path: "/passport-size-photo-maker-india" },
      { name: "Compress Image to 20KB", path: "/compress-image-to-20kb" },
      { name: "Image Compressor for Online Forms", path: "/image-compressor-for-online-forms" }
    ]
  },
  "convert-jpg-to-pdf-under-100kb": {
    slug: "convert-jpg-to-pdf-under-100kb",
    title: "Convert JPG to PDF Under 100KB Online Free",
    metaTitle: "Convert JPG to PDF Under 100KB – Free Online Tool | ToolsFlow",
    metaDescription: "Convert JPG images to PDF under 100KB for free. Perfect for form submissions, applications, and document uploads. No signup needed.",
    keyword: "convert jpg to pdf under 100kb",
    toolPath: "/jpg-to-pdf",
    toolComponent: "jpg-to-pdf",
    introduction: `Many online forms and portals require PDF files under 100KB. Converting a JPG image to a small PDF can be tricky without the right tool. Our free JPG to PDF converter creates optimized PDFs that stay under 100KB — perfect for exam applications, government forms, and document submissions. Simply upload your JPG image, and the tool converts it into a compact PDF file. For best results, compress your image first using our Image Compressor, then convert the smaller image to PDF. The entire process happens in your browser, keeping your files private and secure. No signup, no watermarks, unlimited conversions.`,
    whenToUse: `Use this process when a form specifically asks for a PDF and sets a maximum size, such as 100KB. First confirm whether the limit applies to the whole PDF or to each document, and whether the portal accepts image-only PDFs. Compressing the source JPG before conversion may help, but the result is not guaranteed to fall below the limit; check the downloaded PDF's actual size and readability. Keep the original scan, and avoid lowering quality so far that names, dates, or signatures become hard to read.`,
    howToUse: [
      { step: "Compress first (optional)", detail: "Use our Image Compressor to reduce the JPG size before converting." },
      { step: "Upload your JPG", detail: "Click the upload area and select your JPG image." },
      { step: "Convert to PDF", detail: "The tool automatically converts your image into a PDF document." },
      { step: "Download the PDF", detail: "Click 'Download PDF' to save the file. Check that it's under 100KB." }
    ],
    features: [
      "Convert JPG to compact PDF files",
      "Optimized to stay under 100KB",
      "Supports multiple images",
      "100% free with no watermarks",
      "Browser-based — files stay private",
      "Works on all devices"
    ],
    faqs: [
      { question: "How can I make sure the PDF is under 100KB?", answer: "First compress your JPG using our Image Compressor with low quality settings, then convert the compressed image to PDF." },
      { question: "Can I convert multiple images to one PDF?", answer: "Yes! Our JPG to PDF tool supports multiple images in a single PDF." },
      { question: "Is the conversion free?", answer: "Yes, completely free with no limits or signup required." },
      { question: "Will the quality be affected?", answer: "The PDF quality depends on the input image. For best results, start with a reasonably sized image." },
      { question: "How do I verify the PDF size after conversion?", answer: "Download the PDF and check its file details. Compression can help, but the result depends on the source image and must be checked against the portal's limit." },
      { question: "Can I submit the converted PDF as an official document?", answer: "Check the form's file and document rules first. This tool places images in a PDF; it does not verify signatures, text, or official acceptance." }, { question: "How do I convert JPG to PDF under 1000 KB online for free?", answer: "Upload your JPG to ToolsFlow's JPG to PDF converter, which is free with no sign-up, and first compress or resize the image if needed so the resulting PDF stays under 1000 KB. Your files are processed in your browser, so the conversion is free and private, and you can repeat it with a smaller or more compressed image if the first PDF is still over 1000 KB." }
    ],
    relatedTools: [
      { name: "JPG to PDF", path: "/jpg-to-pdf" },
      { name: "Image Compressor", path: "/image-compressor" },
      { name: "PDF to JPG", path: "/pdf-to-jpg" },
      { name: "Image Resizer", path: "/image-resizer" }
    ],
    relatedSeoPages: [
      { name: "Compress Image to 50KB", path: "/compress-image-to-50kb" },
      { name: "Convert PNG to JPG Online", path: "/convert-png-to-jpg-online" },
      { name: "Compress Image to 20KB", path: "/compress-image-to-20kb" }
    ]
  },
  "image-compressor-for-online-forms": {
    slug: "image-compressor-for-online-forms",
    title: "Image Compressor for Online Forms – Free Tool",
    metaTitle: "Image Compressor for Online Forms – Free Online Tool | ToolsFlow",
    metaDescription: "Compress images for online forms, government portals, and applications. Reduce photo size to meet upload limits. Free, fast, and secure.",
    keyword: "image compressor for online forms",
    toolPath: "/image-compressor",
    toolComponent: "image-compressor",
    introduction: `Uploading images to online forms often comes with strict file size limits — 20KB, 50KB, 100KB, or 200KB. Our free image compressor is designed specifically for this use case. Whether you're filling out a government form, registering for an exam, or submitting a job application, this tool helps you compress your photos and signature images to meet exact size requirements. The adjustable quality slider gives you precise control over the final file size. All compression happens in your browser, so your personal photos and documents never leave your device. It's fast, free, and works on any device including smartphones.`,
    whenToUse: `Use the compressor when a form rejects an otherwise suitable photograph or signature because its file is above the stated limit. Before processing, note the portal's permitted formats, pixel dimensions, and maximum size; a smaller file alone may still be rejected if another requirement is missed. Start from the original image, reduce quality gradually, and inspect text or facial detail after each attempt. Keep the output just below the maximum rather than relying on an exact boundary, then reopen the downloaded file and confirm it is the one you intend to upload.`,
    howToUse: [
      { step: "Upload your photo", detail: "Click the upload area and select the image you need to compress." },
      { step: "Set the quality", detail: "Use the quality slider — lower values create smaller files. Try 20–40% for forms requiring under 50KB." },
      { step: "Check the size", detail: "Review the compressed file size in the results section." },
      { step: "Re-adjust if needed", detail: "Change the quality slider and re-compress until you hit the target size." },
      { step: "Download", detail: "Click 'Download Compressed Image' to save the optimized file." }
    ],
    features: [
      "Compress to exact file size limits (20KB, 50KB, 100KB)",
      "Adjustable quality slider for precise control",
      "Supports JPG, PNG, and WEBP",
      "100% free — no signup or watermarks",
      "Browser-based — files stay private",
      "Works on mobile, tablet, and desktop"
    ],
    faqs: [
      { question: "How do I compress to a specific size like 20KB?", answer: "Use the quality slider and set it low (10–30%). Check the result and adjust until the file is under your target size." },
      { question: "Is this safe for personal documents?", answer: "Yes. All processing happens in your browser. No files are uploaded to any server." },
      { question: "Can I compress passport photos?", answer: "Yes! This tool works great for passport photos, signature images, and any other photos needed for forms." },
      { question: "Is there a limit on how many images I can compress?", answer: "No limits at all. Compress as many images as you need." },
      { question: "Does compression change image dimensions?", answer: "Compression usually changes file size rather than pixel width or height. Use the Image Resizer as well if your form specifies dimensions." },
      { question: "What should I check before uploading a compressed photo?", answer: "Confirm the portal's permitted format, dimensions, background, and file-size range, then open the downloaded image to review its detail." }
    ],
    relatedTools: [
      { name: "Image Compressor", path: "/image-compressor" },
      { name: "Image Resizer", path: "/image-resizer" },
      { name: "Background Remover", path: "/background-remover" },
      { name: "JPG to PDF", path: "/jpg-to-pdf" }
    ],
    relatedSeoPages: [
      { name: "Compress Image to 20KB", path: "/compress-image-to-20kb" },
      { name: "Compress Image to 50KB", path: "/compress-image-to-50kb" },
      { name: "Passport Size Photo Maker India", path: "/passport-size-photo-maker-india" }
    ]
  },
  "resize-image-for-whatsapp-dp": {
    slug: "resize-image-for-whatsapp-dp",
    title: "Resize Image for WhatsApp DP Online Free",
    metaTitle: "Resize Image for WhatsApp DP – Free Online Tool | ToolsFlow",
    metaDescription: "Resize any image for WhatsApp profile picture (DP) online for free. Set perfect 500x500 dimensions. No app needed, works in browser.",
    keyword: "resize image for whatsapp dp",
    toolPath: "/image-resizer",
    toolComponent: "image-resizer",
    introduction: `Want the perfect WhatsApp profile picture? WhatsApp displays profile photos as circular images, and the ideal size is 500×500 pixels for the best clarity. Our free online image resizer lets you crop and resize any photo to the perfect WhatsApp DP dimensions in seconds. No app download needed — just upload your photo, set the dimensions to 500×500, and download the resized image. The tool works on all devices including Android and iPhone browsers. Your photos are processed entirely in your browser, so they remain completely private. Get a crisp, high-quality WhatsApp DP without any hassle.`,
    whenToUse: `Use a square resize when you want to prepare a photograph for a WhatsApp display picture or another profile slot that crops to a circle. Choose a clear source, place the face or main subject near the centre, and leave some space around it so the circular crop does not cut off hair or shoulders. WhatsApp may display profile images at different sizes on different screens, so preview the result in the app before keeping it. Resizing does not perform a custom crop; adjust the source framing first if the subject is off-centre.`,
    howToUse: [
      { step: "Upload your photo", detail: "Click the upload area and select the photo you want to use as your WhatsApp DP." },
      { step: "Set dimensions to 500×500", detail: "Enter 500 for both width and height to create a square image." },
      { step: "Preview the result", detail: "Check that your face or subject is centered in the square frame." },
      { step: "Download", detail: "Click 'Download Resized Image' and set it as your WhatsApp profile picture." }
    ],
    features: [
      "Resize to perfect WhatsApp DP dimensions (500×500 px)",
      "Supports JPG, PNG, and WEBP",
      "Instant processing — no waiting",
      "100% free with no watermarks",
      "Works on all devices — Android, iPhone, desktop",
      "Private — photos never leave your browser"
    ],
    faqs: [
      { question: "What is the ideal size for a WhatsApp DP?", answer: "The recommended size is 500×500 pixels. WhatsApp crops profile pictures into a circle, so a square image works best." },
      { question: "Can I resize multiple photos?", answer: "Yes! Resize as many images as you want — there are no limits." },
      { question: "Will resizing reduce my image quality?", answer: "If you're making the image smaller, quality is preserved. If enlarging significantly, some blurriness may occur." },
      { question: "Do I need to install an app?", answer: "No. The tool works entirely in your web browser on any device." },
      { question: "Why is part of my photo outside the WhatsApp profile circle?", answer: "WhatsApp displays profile pictures in a circular frame. Leave space around the subject and preview the final crop in the app." },
      { question: "Does the resizer move my face to the centre?", answer: "No. It changes image dimensions but does not reposition the subject. Crop or frame the image before resizing if needed." }
    ],
    relatedTools: [
      { name: "Image Resizer", path: "/image-resizer" },
      { name: "Image Compressor", path: "/image-compressor" },
      { name: "Background Remover", path: "/background-remover" },
      { name: "Color Picker", path: "/color-picker" }
    ],
    relatedSeoPages: [
      { name: "Passport Size Photo Maker India", path: "/passport-size-photo-maker-india" },
      { name: "Signature Resize Online", path: "/signature-resize-online" },
      { name: "Reduce Image Size Without Losing Quality", path: "/reduce-image-size-without-losing-quality" }
    ]
  },
  "convert-png-to-jpg-online": {
    slug: "convert-png-to-jpg-online",
    title: "Convert PNG to JPG Online Free",
    metaTitle: "Convert PNG to JPG Online – Free Tool | ToolsFlow",
    metaDescription: "Convert PNG images to JPG format online for free. Reduce file size by switching formats. No software, no signup. Fast and secure.",
    keyword: "convert png to jpg online",
    toolPath: "/image-compressor",
    toolComponent: "image-compressor",
    introduction: `PNG files are great for images with transparency, but they're often much larger than JPG files. If you need to convert a PNG to JPG to reduce file size or meet format requirements, our free online tool makes it simple. Upload your PNG image and our compressor will process it into a smaller, optimized file. JPG format is widely accepted across websites, social media, email attachments, and online forms. Converting from PNG to JPG can reduce file sizes by 50–80% while maintaining good visual quality. The conversion happens entirely in your browser — no software installation needed, no files uploaded to any server. It's fast, free, and works on all devices.`,
    whenToUse: `Choose JPG output when the receiving service requires it or when a photograph must be shared at a smaller size. Before converting, check whether the PNG contains transparent areas: JPG has no transparency, so those areas become a solid background in the output. This makes conversion suitable for ordinary photos but not for logos or graphics that need a transparent edge. Keep the PNG as your source, choose a quality setting that preserves important detail, and open the downloaded file to verify its appearance and extension before uploading or sending it.`,
    howToUse: [
      { step: "Upload your PNG image", detail: "Click the upload area and select your PNG file." },
      { step: "Set quality level", detail: "Use the quality slider to balance between file size and image quality." },
      { step: "Download as JPG", detail: "The compressed output will be in an optimized format ready for use." },
      { step: "Rename if needed", detail: "Change the file extension to .jpg if your system doesn't do it automatically." }
    ],
    features: [
      "Convert PNG to smaller JPG format",
      "Reduce file size by up to 80%",
      "Adjustable quality slider",
      "100% free with no watermarks",
      "Browser-based — completely private",
      "Works on mobile and desktop"
    ],
    faqs: [
      { question: "Why should I convert PNG to JPG?", answer: "JPG files are significantly smaller than PNGs. Converting saves storage space and makes files easier to upload and share." },
      { question: "Will I lose transparency?", answer: "Yes. JPG format does not support transparency. Transparent areas will be converted to white." },
      { question: "Is the quality loss noticeable?", answer: "At 80% quality, most people cannot see a difference. Lower quality settings will show some artifacts." },
      { question: "Is this tool free?", answer: "Yes, completely free with unlimited usage and no signup required." },
      { question: "Will a JPG always be smaller than the PNG?", answer: "Not always. File size depends on image content and quality settings. Compare the output before choosing which file to use." },
      { question: "Should I keep the original PNG?", answer: "Yes. Keep it as your source, especially if you may need transparency or want to create a different quality version later." }
    ],
    relatedTools: [
      { name: "Image Compressor", path: "/image-compressor" },
      { name: "Image Resizer", path: "/image-resizer" },
      { name: "JPG to PDF", path: "/jpg-to-pdf" },
      { name: "PDF to JPG", path: "/pdf-to-jpg" }
    ],
    relatedSeoPages: [
      { name: "Compress Image to 50KB", path: "/compress-image-to-50kb" },
      { name: "Reduce Image Size Without Losing Quality", path: "/reduce-image-size-without-losing-quality" },
      { name: "Convert JPG to PDF Under 100KB", path: "/convert-jpg-to-pdf-under-100kb" }
    ]
  },
  "reduce-image-size-without-losing-quality": {
    slug: "reduce-image-size-without-losing-quality",
    title: "Reduce Image Size Without Losing Quality – Online Free",
    metaTitle: "Reduce Image Size Without Losing Quality – Free Tool | ToolsFlow",
    metaDescription: "Reduce image file size without losing visible quality. Smart compression for JPG, PNG, WEBP. Free online tool, no signup required.",
    keyword: "reduce image size without losing quality",
    toolPath: "/image-compressor",
    toolComponent: "image-compressor",
    introduction: `Want to reduce your image file size without sacrificing visual quality? Our smart image compressor uses advanced algorithms to remove unnecessary data from your images while preserving the details that matter. The result: files that are 30–70% smaller but look virtually identical to the original. This is perfect for website optimization, email attachments, social media posts, and storage management. The key is finding the right balance — our adjustable quality slider lets you experiment until you get the perfect combination of small file size and high visual quality. Set quality to 70–85% for optimal results. Everything runs in your browser, so your images stay completely private.`,
    whenToUse: `Use compression when an image is slow to upload, takes too much storage, or exceeds a sharing limit, and you want to retain an acceptable appearance. Work from a copy of the largest original available, then compare the output at the size people will actually view it. Text, fine lines, and gradients can reveal quality loss sooner than a busy photograph. There is no setting that guarantees zero visible or data loss for every file, so adjust the slider to suit the image and keep the original for future edits.`,
    howToUse: [
      { step: "Upload your image", detail: "Click the upload area and select a JPG, PNG, or WEBP image." },
      { step: "Set quality to 75–85%", detail: "This range gives the best balance between size reduction and quality preservation." },
      { step: "Compare sizes", detail: "Check the original vs. compressed size to see your savings." },
      { step: "Fine-tune if needed", detail: "Adjust the slider up for better quality or down for smaller size." },
      { step: "Download", detail: "Click 'Download Compressed Image' to save the optimized file." }
    ],
    features: [
      "Smart compression preserves visual quality",
      "Typically 30–70% size reduction",
      "Adjustable quality slider (10–100%)",
      "Supports JPG, PNG, and WEBP",
      "100% free — no signup or watermarks",
      "Browser-based — files stay private"
    ],
    faqs: [
      { question: "What quality setting preserves the most quality?", answer: "Setting quality to 75–85% typically gives excellent results with 30–50% file size reduction and no visible quality loss." },
      { question: "Can I really reduce size without any quality loss?", answer: "At higher quality settings (80–100%), the quality loss is imperceptible to the human eye, even though the file is significantly smaller." },
      { question: "Which format compresses best?", answer: "JPG typically achieves the highest compression ratios. WEBP offers the best quality-to-size ratio among modern formats." },
      { question: "Is there a file size limit?", answer: "You can compress images up to 20MB in size." },
      { question: "How do I tell whether compression has gone too far?", answer: "Look closely at text, edges, gradients, and fine detail. If artefacts are visible at the intended size, increase quality and try again." },
      { question: "Does compression guarantee no visible quality change?", answer: "No setting can guarantee that for every image. Compare the output at its intended size and keep the original if detail matters." }
    ],
    relatedTools: [
      { name: "Image Compressor", path: "/image-compressor" },
      { name: "Image Resizer", path: "/image-resizer" },
      { name: "Background Remover", path: "/background-remover" },
      { name: "JPG to PDF", path: "/jpg-to-pdf" }
    ],
    relatedSeoPages: [
      { name: "Compress Image to 20KB", path: "/compress-image-to-20kb" },
      { name: "Compress Image to 50KB", path: "/compress-image-to-50kb" },
      { name: "Convert PNG to JPG Online", path: "/convert-png-to-jpg-online" }
    ]
  },
  "free-qr-code-generator": {
    slug: "free-qr-code-generator",
    title: "Free QR Code Generator – Create QR Codes Online",
    metaTitle: "Free QR Code Generator – Create QR Codes Online | ToolsFlow",
    metaDescription: "Generate free QR codes for URLs, text, Wi-Fi, and more. Download high-quality PNG. No signup, no watermarks. Fast and easy to use.",
    keyword: "free qr code generator",
    toolPath: "/qr-generator",
    toolComponent: "qr-generator",
    introduction: `Looking for a completely free QR code generator? Our tool lets you create high-quality QR codes for any purpose — website URLs, plain text, contact information, Wi-Fi networks, and more. QR codes are everywhere: on business cards, product packaging, restaurant menus, event tickets, and marketing materials. With our free generator, creating one takes just seconds. Enter your content, and the QR code is generated instantly in real-time. Download it as a high-quality PNG image ready for printing or digital use. No signup, no watermarks, no hidden charges. The tool works entirely in your browser, so your data remains private and secure.`,
    whenToUse: `Use a QR code when people need a quick way to open a web address or read short information from a printed notice, poster, menu, or screen. For an Indian business or event, it can make a UPI payment link, WhatsApp contact, map location, or registration page easier to reach, provided the destination is correct and suitable to share. Test the downloaded code with a phone camera and, for payment links, verify the displayed recipient and amount before completing any transaction. Keep the code legible at its printed size and explain what scanning it will do.`,
    howToUse: [
      { step: "Enter your content", detail: "Type or paste a URL, text, or any data you want to encode." },
      { step: "QR code generates automatically", detail: "Watch the QR code appear in real-time as you type." },
      { step: "Download as PNG", detail: "Click 'Download QR Code' to save a high-quality image file." },
      { step: "Print or share", detail: "Use the QR code on business cards, flyers, websites, or anywhere you need it." }
    ],
    features: [
      "Generate QR codes instantly for free",
      "Supports URLs, text, and more",
      "Download as high-quality PNG",
      "No signup, no watermarks, no limits",
      "Browser-based — completely private",
      "Works on all devices"
    ],
    faqs: [
      { question: "Is this QR code generator really free?", answer: "Yes! It's 100% free with no hidden charges, no signup, and no watermarks on your QR codes." },
      { question: "Do the QR codes expire?", answer: "No. Static QR codes never expire. They work as long as the encoded content (like a URL) is valid." },
      { question: "Can I use these QR codes commercially?", answer: "Absolutely. QR codes generated here can be used for any purpose — personal or commercial." },
      { question: "What's the best size for printing?", answer: "Print QR codes at least 2cm × 2cm for reliable scanning. Larger sizes scan better from a distance." },
      { question: "Is my data safe?", answer: "Yes. All QR codes are generated in your browser. No data is sent to any server." },
      { question: "Can I use the QR code for a UPI or WhatsApp link?", answer: "Enter the link or text you want to share, then scan the result yourself to confirm it opens the intended destination before printing." },
      { question: "Will a static QR code stop working?", answer: "The image itself does not expire, but the website or redirect address encoded in it can change or become unavailable." }
    ],
    relatedTools: [
      { name: "QR Code Generator", path: "/qr-generator" },
      { name: "URL Shortener", path: "/url-shortener" },
      { name: "Password Generator", path: "/password-generator" },
      { name: "Color Picker", path: "/color-picker" }
    ],
    relatedSeoPages: [
      { name: "Compress Image to 50KB", path: "/compress-image-to-50kb" },
      { name: "Convert PNG to JPG Online", path: "/convert-png-to-jpg-online" },
      { name: "Reduce Image Size Without Losing Quality", path: "/reduce-image-size-without-losing-quality" }
    ]
  }
};

export const seoPagesList = Object.values(seoPages);
