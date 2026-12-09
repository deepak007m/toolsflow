const ALLOWED_ORIGINS = [
  'https://toolsflow.deepakmahto.me',
  'https://id-preview--7937ca8f-bebe-4306-92cd-88e720699a4d.lovable.app',
];

function buildCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.includes(origin)
    || /^https:\/\/.*\.lovable\.app$/.test(origin)
    || /^https:\/\/.*\.lovableproject\.com$/.test(origin)
    ? origin
    : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Vary': 'Origin',
  };
}

const RATE_LIMIT_MAP = new Map<string, { count: number; resetAt: number }>();
const MAX_REQUESTS_PER_DAY = 3;

// Use Supabase/Deno-provided connection info; never trust client-supplied x-forwarded-for header.
function getRateLimitKey(req: Request, info?: Deno.ServeHandlerInfo): string {
  const remoteAddr = (info?.remoteAddr as Deno.NetAddr | undefined)?.hostname;
  if (remoteAddr) return remoteAddr;
  // Fallback: hash of user-agent + accept-language to provide weak bucketing
  const ua = req.headers.get('user-agent') || 'unknown';
  return `ua:${ua.slice(0, 64)}`;
}

function checkRateLimit(key: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = RATE_LIMIT_MAP.get(key);
  
  if (!entry || now > entry.resetAt) {
    RATE_LIMIT_MAP.set(key, { count: 1, resetAt: now + 24 * 60 * 60 * 1000 });
    return { allowed: true, remaining: MAX_REQUESTS_PER_DAY - 1 };
  }
  
  if (entry.count >= MAX_REQUESTS_PER_DAY) {
    return { allowed: false, remaining: 0 };
  }
  
  entry.count++;
  return { allowed: true, remaining: MAX_REQUESTS_PER_DAY - entry.count };
}

Deno.serve(async (req, info) => {
  const corsHeaders = buildCorsHeaders(req);
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('REMOVE_BG_API_KEY');
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'API key not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const rateLimitKey = getRateLimitKey(req, info);
    const { allowed, remaining } = checkRateLimit(rateLimitKey);

    if (!allowed) {
      return new Response(JSON.stringify({ 
        error: 'Free limit reached. Try again tomorrow.',
        rateLimited: true 
      }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const formData = await req.formData();
    const imageFile = formData.get('image_file');

    if (!imageFile || !(imageFile instanceof File)) {
      return new Response(JSON.stringify({ error: 'No image file provided' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(imageFile.type)) {
      return new Response(JSON.stringify({ error: 'Unsupported file type. Use JPG, PNG, or WEBP.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (imageFile.size > 12 * 1024 * 1024) {
      return new Response(JSON.stringify({ error: 'File too large. Maximum size is 12MB.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const removeBgForm = new FormData();
    removeBgForm.append('image_file', imageFile);
    removeBgForm.append('size', 'auto');

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: { 'X-Api-Key': apiKey },
      body: removeBgForm,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('remove.bg API error:', response.status, errorText);
      return new Response(JSON.stringify({ 
        error: response.status === 402 
          ? 'API credits exhausted. Please try again later.' 
          : 'Background removal failed. Please try again.' 
      }), {
        status: response.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const imageBuffer = new Uint8Array(await response.arrayBuffer());
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < imageBuffer.length; i += chunkSize) {
      binary += String.fromCharCode(...imageBuffer.subarray(i, i + chunkSize));
    }
    const base64 = btoa(binary);

    return new Response(JSON.stringify({ 
      image: `data:image/png;base64,${base64}`,
      remaining 
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Edge function error:', error);
    return new Response(JSON.stringify({ error: 'An unexpected error occurred' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
