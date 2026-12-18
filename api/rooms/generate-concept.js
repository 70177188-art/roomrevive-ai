const PALETTE_SWATCHES = {
  'Warm Ivory & Sage': ['#FAF8F4', '#E6E1D6', '#8DA590', '#4E6451'],
  'Charcoal & Linen': ['#F4F1EA', '#CBC4B8', '#565C57', '#222523'],
  'Terracotta & Sand': ['#F8F2E9', '#DFCBB5', '#B9785A', '#6E4634'],
  'Nordic Birch & Mist': ['#F7F7F5', '#DCE3DF', '#B8A890', '#5E6E6B'],
  'Espresso & Champagne': ['#F5EFE4', '#D8C3A0', '#7B6148', '#332821'],
  'Olive & Travertine': ['#F4EFE6', '#D7CEC0', '#7C8768', '#3E4634'],
};

function buildHeaders(hfToken) {
  const headers = { 'Content-Type': 'application/json' };
  if (hfToken) {
    headers.Authorization = `Bearer ${hfToken}`;
  }
  return headers;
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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const spaceUrl = (process.env.HF_SPACE_URL || '').trim().replace(/\/+$/, '');
  const hfToken = (process.env.HF_TOKEN || '').trim();

  if (!spaceUrl) {
    return res.status(503).json({
      error: 'Hugging Face Space URL (HF_SPACE_URL) is not configured on Vercel.',
    });
  }

  const { imageDataUrl, imageMeta, preferences, variationIndex = 1 } = req.body || {};
  if (!imageDataUrl || !preferences) {
    return res.status(400).json({ error: 'Missing imageDataUrl or preferences payload.' });
  }

  try {
    const headers = buildHeaders(hfToken);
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
      return res.status(502).json({
        error: `Hugging Face Space rejected request (${startRes.status}): ${text.slice(0, 200)}`,
      });
    }

    const { event_id: eventId } = await startRes.json();
    if (!eventId) {
      return res.status(502).json({ error: 'Hugging Face Space did not return an event_id.' });
    }

    const resultRes = await fetch(`${callUrl}/${eventId}`, {
      method: 'GET',
      headers: hfToken ? { Authorization: `Bearer ${hfToken}` } : {},
    });

    if (!resultRes.ok) {
      const text = await resultRes.text();
      return res.status(502).json({
        error: `Failed to retrieve Hugging Face result (${resultRes.status}): ${text.slice(0, 200)}`,
      });
    }

    const sseText = await resultRes.text();
    const [generatedImageUrl, promptUsed] = parseGradioSseOutput(sseText);

    return res.status(200).json({
      isSimulated: false,
      provider: 'huggingface-space',
      model: 'Vaneeza090706/roomrevive-interior-lora',
      variationIndex,
      conceptTitle: `${preferences.style} ${preferences.roomType} — AI Redesign #${variationIndex}`,
      generatedImageUrl,
      promptUsed,
      disclaimer:
        'Generated live via Hugging Face Space using Stable Diffusion v1.5 + Vaneeza090706/roomrevive-interior-lora.',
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
      error: err.message || 'Unexpected error calling Hugging Face Space.',
    });
  }
}
