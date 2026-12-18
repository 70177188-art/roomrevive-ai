const PALETTE_SWATCHES = {
  'Warm Ivory & Sage': ['#FAF8F4', '#E6E1D6', '#8DA590', '#4E6451'],
  'Charcoal & Linen': ['#F4F1EA', '#CBC4B8', '#565C57', '#222523'],
  'Terracotta & Sand': ['#F8F2E9', '#DFCBB5', '#B9785A', '#6E4634'],
  'Nordic Birch & Mist': ['#F7F7F5', '#DCE3DF', '#B8A890', '#5E6E6B'],
  'Espresso & Champagne': ['#F5EFE4', '#D8C3A0', '#7B6148', '#332821'],
  'Olive & Travertine': ['#F4EFE6', '#D7CEC0', '#7C8768', '#3E4634'],
};

function buildInteriorPrompt(preferences, variationIndex) {
  const furnitureText = preferences.furniture?.length
    ? `, featuring ${preferences.furniture.join(', ')}`
    : '';
  const notesText = preferences.notes ? `, ${preferences.notes}` : '';
  const moodVariation = [
    'soft morning daylight',
    'warm afternoon sunbeams',
    'serene ambient architectural lighting',
    'crisp natural window light',
  ][(Number(variationIndex) - 1) % 4];

  return (
    `Photorealistic ${preferences.style} ${preferences.roomType} interior design, ` +
    `${preferences.palette} color palette${furnitureText}${notesText}, ` +
    `${moodVariation}, architectural digest editorial photography, clean realistic perspective, high detail`
  );
}

async function generateWithCloudflare({ accountId, apiToken, imageDataUrl, preferences, variationIndex }) {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/runwayml/stable-diffusion-v1-5-img2img`;
  const pureBase64 = imageDataUrl.includes(',') ? imageDataUrl.split(',')[1] : imageDataUrl;
  const prompt = buildInteriorPrompt(preferences, variationIndex);
  const strength = Math.min(0.76, 0.58 + ((Number(variationIndex) - 1) % 4) * 0.05);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      negative_prompt:
        'blurry, distorted walls, warped perspective, watermark, text, low quality, artifacts',
      image_b64: pureBase64,
      strength,
      num_steps: 20,
      guidance: 7.5,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Cloudflare Workers AI error (${response.status}): ${errText.slice(0, 220)}`);
  }

  const contentType = response.headers.get('content-type') || 'image/png';
  if (contentType.includes('application/json')) {
    const json = await response.json();
    if (json?.result?.image) {
      return {
        generatedImageUrl: `data:image/png;base64,${json.result.image}`,
        promptUsed: prompt,
      };
    }
    throw new Error(json?.errors?.[0]?.message || 'Cloudflare Workers AI returned unexpected JSON.');
  }

  const arrayBuffer = await response.arrayBuffer();
  const base64Out = Buffer.from(arrayBuffer).toString('base64');
  return {
    generatedImageUrl: `data:${contentType};base64,${base64Out}`,
    promptUsed: prompt,
  };
}

function parseGradioSseOutput(sseText) {
  const lines = sseText.split('\n');
  let lastEvent = '';
  let lastData = '';

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith('event:')) {
      lastEvent = line.slice(6).trim();
    } else if (line.startsWith('data:')) {
      lastData = line.slice(5).trim();
    }
  }

  if (lastEvent === 'error') {
    throw new Error(`Hugging Face Space error: ${lastData || 'Inference failed'}`);
  }
  if (!lastData) {
    throw new Error('Hugging Face Space returned an empty response.');
  }

  const parsed = JSON.parse(lastData);
  if (!Array.isArray(parsed) || !parsed[0]) {
    throw new Error('Unexpected response payload from Hugging Face Space.');
  }
  return parsed;
}

async function generateWithHuggingFace({ spaceUrl, hfToken, imageDataUrl, preferences, variationIndex }) {
  const headers = { 'Content-Type': 'application/json' };
  if (hfToken) headers.Authorization = `Bearer ${hfToken}`;

  const callUrl = `${spaceUrl}/gradio_api/call/generate_redesign`;
  const startRes = await fetch(callUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      data: [
        imageDataUrl,
        preferences.roomType || 'Living Room',
        preferences.style || 'Modern',
        preferences.palette || 'Warm Ivory & Sage',
        (preferences.furniture || []).join(', '),
        preferences.budget || 'Balanced',
        preferences.notes || '',
        Number(variationIndex) || 1,
      ],
    }),
  });

  if (!startRes.ok) {
    const text = await startRes.text();
    throw new Error(`Hugging Face Space rejected request (${startRes.status}): ${text.slice(0, 200)}`);
  }

  const { event_id: eventId } = await startRes.json();
  if (!eventId) {
    throw new Error('Hugging Face Space did not return an event_id.');
  }

  const resultRes = await fetch(`${callUrl}/${eventId}`, {
    method: 'GET',
    headers: hfToken ? { Authorization: `Bearer ${hfToken}` } : {},
  });

  if (!resultRes.ok) {
    const text = await resultRes.text();
    throw new Error(`Failed to retrieve Hugging Face result (${resultRes.status}): ${text.slice(0, 200)}`);
  }

  const sseText = await resultRes.text();
  const [generatedImageUrl, promptUsed] = parseGradioSseOutput(sseText);
  return { generatedImageUrl, promptUsed };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const cfAccountId = (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
  const cfApiToken = (process.env.CLOUDFLARE_API_TOKEN || '').trim();
  const hfSpaceUrl = (process.env.HF_SPACE_URL || '').trim().replace(/\/+$/, '');
  const hfToken = (process.env.HF_TOKEN || '').trim();

  const cloudflareReady = Boolean(cfAccountId && cfApiToken);
  const hfReady = Boolean(hfSpaceUrl);

  if (!cloudflareReady && !hfReady) {
    return res.status(503).json({
      error: 'No AI provider is configured on Vercel (CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN or HF_SPACE_URL).',
    });
  }

  const { imageDataUrl, imageMeta, preferences, variationIndex = 1 } = req.body || {};
  if (!imageDataUrl || !preferences) {
    return res.status(400).json({ error: 'Missing imageDataUrl or preferences payload.' });
  }

  try {
    const provider = cloudflareReady ? 'cloudflare-workers-ai' : 'huggingface-space';
    const modelLabel = cloudflareReady
      ? '@cf/runwayml/stable-diffusion-v1-5-img2img'
      : 'Vaneeza090706/roomrevive-interior-lora';

    const { generatedImageUrl, promptUsed } = cloudflareReady
      ? await generateWithCloudflare({
          accountId: cfAccountId,
          apiToken: cfApiToken,
          imageDataUrl,
          preferences,
          variationIndex,
        })
      : await generateWithHuggingFace({
          spaceUrl: hfSpaceUrl,
          hfToken,
          imageDataUrl,
          preferences,
          variationIndex,
        });

    return res.status(200).json({
      isSimulated: false,
      provider,
      model: modelLabel,
      variationIndex,
      conceptTitle: `${preferences.style} ${preferences.roomType} — AI Redesign #${variationIndex}`,
      generatedImageUrl,
      promptUsed,
      disclaimer: cloudflareReady
        ? 'Generated live via Cloudflare Workers AI (Stable Diffusion v1.5 Image-to-Image) from your uploaded room photo.'
        : 'Generated live via Hugging Face Space using Stable Diffusion v1.5 + Vaneeza090706/roomrevive-interior-lora.',
      previewTreatment: {
        filterCss: 'none',
        washColor: 'transparent',
        swatches: PALETTE_SWATCHES[preferences.palette] || PALETTE_SWATCHES['Warm Ivory & Sage'],
      },
      paletteMood: preferences.palette,
      lightingPlan:
        'AI-conditioned daylight & warm ambient balance derived from your uploaded room photo.',
      materialDirection: `${preferences.style} surface harmony with ${preferences.palette} accents.`,
      recommendedPieces: preferences.furniture?.length
        ? preferences.furniture.map((item) => `Styled ${item.toLowerCase()} in ${preferences.palette}`)
        : ['Balanced anchor seating', 'Layered warm lighting', 'Coordinated natural textiles'],
      budgetGuidance: `Generated for your ${preferences.budget} tier.`,
      sourceImageResolution: `${imageMeta?.width || '?'} × ${imageMeta?.height || '?'} px`,
    });
  } catch (err) {
    return res.status(500).json({
      error: err.message || 'Unexpected error calling AI generation service.',
    });
  }
}
