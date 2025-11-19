import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return new Response(
        JSON.stringify({ error: 'No file provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // File size validation - max 10MB
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      return new Response(
        JSON.stringify({ error: 'File too large. Maximum size is 10MB' }),
        { status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (file.type !== 'application/pdf') {
      return new Response(
        JSON.stringify({ error: 'File must be a PDF' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Processing PDF conversion request');

    // Read the PDF file
    const arrayBuffer = await file.arrayBuffer();
    const pdfBytes = new Uint8Array(arrayBuffer);

    // Use pdf.co free API for conversion (free tier: 300 requests/month)
    const pdfCoApiKey = Deno.env.get('PDF_CO_API_KEY') || 'demo'; // 'demo' for testing with limitations
    
    // First, upload the PDF to pdf.co
    const uploadResponse = await fetch('https://api.pdf.co/v1/file/upload', {
      method: 'POST',
      headers: {
        'x-api-key': pdfCoApiKey,
        'Content-Type': 'application/octet-stream',
      },
      body: pdfBytes,
    });

    const uploadData = await uploadResponse.json();
    
    if (!uploadData.url) {
      throw new Error('Failed to upload PDF to conversion service');
    }

    console.log('PDF uploaded, converting to images...');

    // Convert PDF to JPG using pdf.co
    const convertResponse = await fetch('https://api.pdf.co/v1/pdf/convert/to/jpg', {
      method: 'POST',
      headers: {
        'x-api-key': pdfCoApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: uploadData.url,
        async: false,
      }),
    });

    const convertData = await convertResponse.json();

    if (!convertData.urls || convertData.urls.length === 0) {
      throw new Error('PDF conversion failed');
    }

    console.log(`Conversion successful: ${convertData.urls.length} pages`);

    // Download all images and convert to base64
    const images = await Promise.all(
      convertData.urls.map(async (imageUrl: string, index: number) => {
        const imageResponse = await fetch(imageUrl);
        const imageBuffer = await imageResponse.arrayBuffer();
        const base64 = btoa(
          new Uint8Array(imageBuffer).reduce(
            (data, byte) => data + String.fromCharCode(byte),
            ''
          )
        );
        return {
          page: index + 1,
          dataUrl: `data:image/jpeg;base64,${base64}`,
        };
      })
    );

    return new Response(
      JSON.stringify({
        success: true,
        pageCount: images.length,
        images: images,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('PDF conversion failed:', error instanceof Error ? error.message : 'Unknown error');
    return new Response(
      JSON.stringify({
        error: 'Failed to convert PDF',
        details: 'Make sure the PDF is valid and not corrupted',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
