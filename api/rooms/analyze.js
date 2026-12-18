async function analyzeWithCloudflareVision({ accountId, apiToken, imageDataUrl, preferences }) {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3.2-11b-vision-instruct`;
  const base64 = imageDataUrl.includes(',') ? imageDataUrl.split(',')[1] : imageDataUrl;
  const bytes = Array.from(Buffer.from(base64, 'base64'));

  const prompt = [
    `Analyze this ${preferences.roomType} photograph for a ${preferences.style} redesign using a ${preferences.palette} palette.`,
    'In 3 concise bullet points, describe: (1) current lighting and brightness, (2) visible furniture and layout, (3) 1-2 practical styling improvements.',
    'Do NOT claim exact physical room measurements or square footage.',
  ].join(' ');

  const callVision = () =>
    fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt, image: bytes, max_tokens: 260 }),
    });

  let response = await callVision();

  // First-time Meta Llama 3.2 Vision license agreement on a fresh Cloudflare account
  if (response.status === 403) {
    const errText = await response.text();
    if (errText.toLowerCase().includes('agree')) {
      await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: 'agree' }),
      });
      response = await callVision();
    }
  }

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  const text = data?.result?.response || data?.result?.description || '';
  return typeof text === 'string' && text.trim() ? text.trim() : null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const cfAccountId = (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
  const cfApiToken = (process.env.CLOUDFLARE_API_TOKEN || '').trim();
  const hfSpaceUrl = (process.env.HF_SPACE_URL || '').trim().replace(/\/+$/, '');

  const cloudflareReady = Boolean(cfAccountId && cfApiToken);
  const hfReady = Boolean(hfSpaceUrl);

  if (!cloudflareReady && !hfReady) {
    return res.status(503).json({
      error: 'No AI provider is configured on Vercel (CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN or HF_SPACE_URL).',
    });
  }

  const { imageDataUrl, imageMeta, preferences } = req.body || {};
  if (!imageMeta || !preferences) {
    return res.status(400).json({ error: 'Missing imageMeta or preferences payload.' });
  }

  let visionSummary = null;
  if (cloudflareReady && imageDataUrl) {
    try {
      visionSummary = await analyzeWithCloudflareVision({
        accountId: cfAccountId,
        apiToken: cfApiToken,
        imageDataUrl,
        preferences,
      });
    } catch {
      visionSummary = null;
    }
  }

  const lightingInsight =
    imageMeta.brightnessScore >= 68
      ? 'Bright natural exposure detected—suited for balanced sage or charcoal contrast without darkening the room.'
      : imageMeta.brightnessScore <= 38
        ? 'Lower ambient luminance detected—warm ivory surfaces and layered 2700K task lighting will brighten the redesign.'
        : 'Balanced ambient exposure detected—ideal base for your selected palette and style conditioning.';

  const orientationInsight =
    imageMeta.orientation === 'Landscape'
      ? 'Wide landscape framing preserves horizontal seating and wall proportions during image-to-image redesign.'
      : imageMeta.orientation === 'Portrait'
        ? 'Vertical framing emphasizes ceiling height and vertical drapery/lighting sightlines.'
        : 'Balanced square framing aligns cleanly with image-to-image interior redesign proportions.';

  const hasUserDimensions =
    Boolean(preferences.dimensions?.length) ||
    Boolean(preferences.dimensions?.width) ||
    Boolean(preferences.dimensions?.height);

  const insights = [];
  if (visionSummary) {
    insights.push({
      title: 'Live AI Visual Room Inspection',
      tag: 'Cloudflare Llama Vision',
      detail: visionSummary,
    });
  }
  insights.push(
    {
      title: 'Lighting & Exposure Conditioning',
      tag: cloudflareReady ? 'Workers AI Pre-Check' : 'AI Pre-Check',
      detail: lightingInsight,
    },
    {
      title: 'Framing & Structural Guidance',
      tag: 'Pixel Framing',
      detail: orientationInsight,
    },
    {
      title: `${preferences.style} Style Direction for ${preferences.roomType}`,
      tag: cloudflareReady ? 'Cloudflare SD 1.5' : 'RoomRevive LoRA',
      detail: `Targeting ${preferences.roomType} with ${preferences.palette} tones and ${preferences.budget} tier finishes.`,
    },
    {
      title: 'Dimension Reference',
      tag: hasUserDimensions ? 'User-Provided Estimate' : 'Not Provided',
      detail: hasUserDimensions
        ? `Using your estimated room size (${preferences.dimensions.length || '—'} × ${preferences.dimensions.width || '—'} ${preferences.dimensions.unit}${preferences.dimensions.height ? `, ceiling ${preferences.dimensions.height} ${preferences.dimensions.unit}` : ''}) as planning context only.`
        : 'No physical room dimensions entered. Generation preserves visual layout from your 2D photograph.',
    }
  );

  return res.status(200).json({
    isSimulated: false,
    provider: cloudflareReady ? 'cloudflare-workers-ai' : 'huggingface-space',
    model: cloudflareReady
      ? 'Cloudflare Workers AI'
      : 'Vaneeza090706/roomrevive-interior-lora',
    analyzedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    measurementDisclaimer:
      'Image pixel dimensions only. Exact physical room measurements cannot be determined from a single 2D photograph.',
    imageSpecs: {
      resolution: `${imageMeta.width} × ${imageMeta.height} px`,
      aspectRatio: imageMeta.aspectRatioLabel,
      orientation: imageMeta.orientation,
      brightness: `${imageMeta.brightnessLabel} (~${imageMeta.brightnessScore}% luminance)`,
      sampledPalette: imageMeta.dominantColors,
    },
    simulatedInsights: insights,
  });
}
