import { COLOR_PALETTES, DESIGN_STYLES } from '../data/designOptions';

const configuredApiBase = (import.meta.env.VITE_AI_API_URL || '').trim().replace(/\/+$/, '');

/**
 * Future-AI-API-ready service configuration.
 * Runs cleanly in browser Demo Mode when VITE_AI_API_URL is not configured,
 * requiring no local backend or API keys for Vercel / static hosting.
 *
 * To connect a real backend later:
 * 1. Set VITE_AI_API_URL in your deployment environment variables (never commit secrets).
 * 2. Wire fetch() calls inside analyzeRoomPhoto() and generateDesignConcept() when isAiConfigured() is true.
 */
export const AI_INTEGRATION_CONFIG = {
  apiBaseUrl: configuredApiBase,
  mode: configuredApiBase ? 'api-configured' : 'demo-mode',
  analyzePath: 'rooms/analyze',
  generatePath: 'rooms/generate-concept',
};

export function isAiConfigured() {
  return Boolean(AI_INTEGRATION_CONFIG.apiBaseUrl);
}

export function getServiceModeInfo() {
  if (isAiConfigured()) {
    return {
      isDemoMode: false,
      label: 'AI Service Configured',
      description: 'Connected to configured external AI service endpoint.',
    };
  }
  return {
    isDemoMode: true,
    label: 'Demo Mode (No Backend Connected)',
    description:
      'No external AI service is configured. Room uploads and pixel checks run locally in your browser, and design previews are simulated examples.',
  };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const STYLE_CURATIONS = {
  Modern: {
    lightingTip: 'Pair recessed warm-dim ambient light (2700K) with a single sculptural floor lamp near seating.',
    materialNote: 'Honed limestone, matte black accents, and smooth oak veneer.',
    piecesByRoom: {
      'Living Room': ['Low-profile linen sectional', 'Travertine drum coffee table', 'Arc brushed-steel floor lamp'],
      Bedroom: ['Upholstered channel headboard', 'Floating oak nightstands', 'Warm globe wall sconces'],
      Kitchen: ['Flat-panel wood or sage lower cabinets', 'Honed quartz waterfall edge', 'Linear linear-bar pendant'],
      Office: ['Minimal oak writing desk', 'Tailored boucle task chair', 'Matte ceramic desk lamp'],
    },
  },
  Minimalist: {
    lightingTip: 'Maximize unobstructed window light and use soft indirect cove or paper-lantern diffusion.',
    materialNote: 'Raw limewash plaster, pale ash timber, and unbleached cotton.',
    piecesByRoom: {
      'Living Room': ['Deep-seat modular sofa in warm ivory', 'Low plinth wood table', 'Oversized woven wool rug'],
      Bedroom: ['Platform timber bed frame', 'Integrated concealed wardrobe', 'Soft linen sheers'],
      Kitchen: ['Handleless matte cabinetry', 'Monolithic stone backsplash', 'Slim architectural pendants'],
      Office: ['Clean-line wall-mounted desk', 'Concealed cable & file credenza', 'Monochrome framed canvas'],
    },
  },
  Luxury: {
    lightingTip: 'Layer a statement chandelier or alabaster pendant with warm accent picture lights.',
    materialNote: 'Veined marble, brushed aged brass, performance velvet, and tailored pleating.',
    piecesByRoom: {
      'Living Room': ['Curved performance-velvet sofa', 'Marble & antique brass coffee table', 'Full-height linen drapery'],
      Bedroom: ['Tall tailored headboard', 'Stone-topped bedside tables', 'Alabaster & brass bedside lamps'],
      Kitchen: ['Inset shaker cabinetry', 'Bookmatched stone island', 'Aged brass bridge faucet & pendants'],
      Office: ['Walnut & leather executive desk', 'Built-in library shelving', 'Brass articulated task lamp'],
    },
  },
  Scandinavian: {
    lightingTip: 'Keep window frames crisp and add layered warm paper or opal-glass fixtures for cozy evenings.',
    materialNote: 'White-oiled birch, wool bouclé, ceramic vessels, and muted sage textiles.',
    piecesByRoom: {
      'Living Room': ['Light timber-frame sofa', 'Rounded birch coffee table', 'Flatweave patterned wool rug'],
      Bedroom: ['Solid ash spindle or slatted bed', 'Sage waffle-weave throw', 'Simple ceramic pendant'],
      Kitchen: ['Soft sage or warm white fronts', 'Butcher-block or light stone counters', 'Spindle-back counter stools'],
      Office: ['Tapered-leg birch desk', 'Pegboard or modular wall shelf', 'Potted olive or ficus plant'],
    },
  },
  Bohemian: {
    lightingTip: 'Use woven rattan or pleated fabric shades to cast warm, textured shadows in the evening.',
    materialNote: 'Cane webbing, terracotta pottery, slub linen, and hand-knotted textiles.',
    piecesByRoom: {
      'Living Room': ['Relaxed slipcovered sofa', 'Carved wood or rattan coffee table', 'Layered vintage-look Kilim rug'],
      Bedroom: ['Cane & oak headboard', 'Textured macramé or woven throws', 'Rattan pendant shade'],
      Kitchen: ['Open wood floating shelves', 'Handcrafted ceramic backsplash', 'Woven seagrass counter stools'],
      Office: ['Warm mango-wood desk', 'Woven rattan accent chair', 'Trailing pothos & terracotta planters'],
    },
  },
};

/**
 * Analyzes the uploaded room photo.
 * Uses the configured remote AI endpoint when VITE_AI_API_URL is set,
 * otherwise runs in browser Demo Mode with real pixel metadata + simulated insights.
 */
export async function analyzeRoomPhoto({ imageMeta, preferences }) {
  if (isAiConfigured()) {
    const endpoint = `${AI_INTEGRATION_CONFIG.apiBaseUrl}/${AI_INTEGRATION_CONFIG.analyzePath}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageMeta, preferences }),
    });
    if (!response.ok) {
      throw new Error(`AI analysis service returned HTTP ${response.status}.`);
    }
    return response.json();
  }

  // Demo Mode: simulated async inspection latency
  await sleep(1100);

  const lightingInsight =
    imageMeta.brightnessScore >= 68
      ? 'Photo appears bright and airy—ideal for muted sage or warm charcoal accents without making the space feel heavy.'
      : imageMeta.brightnessScore <= 38
        ? 'Photo appears relatively low-lit—warm ivory wall tones and layered 2700K lamps will lift perceived brightness.'
        : 'Photo shows balanced natural brightness—both light woods and mid-tone sage upholstery will harmonize smoothly.';

  const orientationInsight =
    imageMeta.orientation === 'Landscape'
      ? 'Wide landscape framing highlights horizontal sightlines—anchor the room with a generous area rug and balanced low seating.'
      : imageMeta.orientation === 'Portrait'
        ? 'Vertical framing emphasizes ceiling height—draw the eye upward with full-height curtains or tall botanicals.'
        : 'Balanced square framing works well with centered focal furniture and symmetrical lighting.';

  const hasUserDimensions =
    Boolean(preferences.dimensions?.length) ||
    Boolean(preferences.dimensions?.width) ||
    Boolean(preferences.dimensions?.height);

  return {
    isSimulated: true,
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
    simulatedInsights: [
      {
        title: 'Lighting & Tone Estimate',
        tag: 'Simulated + Pixel Brightness',
        detail: lightingInsight,
      },
      {
        title: 'Composition & Focal Flow',
        tag: 'Simulated',
        detail: orientationInsight,
      },
      {
        title: `${preferences.style} Fit for ${preferences.roomType}`,
        tag: 'Simulated',
        detail:
          STYLE_CURATIONS[preferences.style]?.materialNote ||
          'Balanced natural textures paired with warm ivory surfaces.',
      },
      {
        title: 'Dimension Reference',
        tag: hasUserDimensions ? 'User-Provided Estimate' : 'Not Provided',
        detail: hasUserDimensions
          ? `Using your estimated room size (${preferences.dimensions.length || '—'} × ${preferences.dimensions.width || '—'} ${preferences.dimensions.unit}${preferences.dimensions.height ? `, ceiling ${preferences.dimensions.height} ${preferences.dimensions.unit}` : ''}) as planning context only.`
          : 'No room dimensions entered. Furniture suggestions below are style-based concepts rather than scaled blueprints.',
      },
    ],
  };
}

/**
 * Generates an interior design concept preview.
 * Uses the configured remote AI endpoint when VITE_AI_API_URL is set,
 * otherwise runs in browser Demo Mode with clearly labeled illustrative previews.
 */
export async function generateDesignConcept({ imageMeta, analysis, preferences, variationIndex = 1 }) {
  if (isAiConfigured()) {
    const endpoint = `${AI_INTEGRATION_CONFIG.apiBaseUrl}/${AI_INTEGRATION_CONFIG.generatePath}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageMeta, analysis, preferences, variationIndex }),
    });
    if (!response.ok) {
      throw new Error(`AI generation service returned HTTP ${response.status}.`);
    }
    return response.json();
  }

  await sleep(1450);

  const styleObj = DESIGN_STYLES.find((s) => s.id === preferences.style) || DESIGN_STYLES[0];
  const paletteObj = COLOR_PALETTES.find((p) => p.id === preferences.palette) || COLOR_PALETTES[0];
  const curation = STYLE_CURATIONS[preferences.style] || STYLE_CURATIONS.Modern;

  const basePieces = curation.piecesByRoom[preferences.roomType] || curation.piecesByRoom['Living Room'];
  const selectedExtras = preferences.furniture?.length
    ? preferences.furniture.slice(0, 3).map((item) => `Curated ${item.toLowerCase()} aligned with ${preferences.palette}`)
    : [];

  // Shift conceptual subtitle & focal emphasis on each regeneration
  const variationThemes = [
    'Serene Daylight Balance',
    'Warm Tactile Contrast',
    'Editorial Soft Minimalism',
    'Botanical Atelier Edition',
  ];
  const themeName = variationThemes[(variationIndex - 1) % variationThemes.length];

  // Subtle brightness/contrast shift on regenerate so user sees visual feedback
  const variationFilterExtras = [
    '',
    ' brightness(1.03) saturate(1.04)',
    ' contrast(1.05) sepia(0.06)',
    ' brightness(1.01) saturate(0.94)',
  ];

  return {
    isSimulated: true,
    variationIndex,
    conceptTitle: `${preferences.style} ${preferences.roomType} — ${themeName}`,
    disclaimer:
      'Illustrative Design Preview (Prototype Simulation): This preview applies palette & lighting mood styling to your photo alongside curated recommendations. No live generative AI image model is connected.',
    previewTreatment: {
      filterCss: `${styleObj.filterCss}${variationFilterExtras[(variationIndex - 1) % variationFilterExtras.length]}`,
      washColor: paletteObj.wash || styleObj.tintOverlay,
      swatches: paletteObj.swatches,
    },
    paletteMood: paletteObj.mood,
    lightingPlan: curation.lightingTip,
    materialDirection: curation.materialNote,
    recommendedPieces: [...basePieces, ...selectedExtras],
    budgetGuidance: `Curated for your ${preferences.budget} tier — prioritize anchor silhouettes and warm lighting first before layered accessories.`,
    sourceImageResolution: `${imageMeta.width} × ${imageMeta.height} px`,
  };
}
