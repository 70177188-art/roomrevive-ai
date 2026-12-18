export const ROOM_TYPES = [
  {
    id: 'Living Room',
    label: 'Living Room',
    description: 'Conversation seating, focal lighting & layered textures',
  },
  {
    id: 'Bedroom',
    label: 'Bedroom',
    description: 'Restful palettes, soft linens & serene bedside balance',
  },
  {
    id: 'Kitchen',
    label: 'Kitchen',
    description: 'Cabinetry harmony, island proportions & warm task light',
  },
  {
    id: 'Office',
    label: 'Office',
    description: 'Focused ergonomics, calm storage & glare-free daylight',
  },
];

export const DESIGN_STYLES = [
  {
    id: 'Modern',
    label: 'Modern',
    tagline: 'Clean architectural lines & warm stone accents',
    filterCss: 'contrast(1.06) saturate(1.05) brightness(1.03)',
    tintOverlay: 'rgba(102, 126, 105, 0.10)',
  },
  {
    id: 'Minimalist',
    label: 'Minimalist',
    tagline: 'Quiet negative space, sculptural forms & soft neutrals',
    filterCss: 'contrast(0.98) saturate(0.84) brightness(1.07)',
    tintOverlay: 'rgba(244, 240, 232, 0.18)',
  },
  {
    id: 'Luxury',
    label: 'Luxury',
    tagline: 'Rich contrast, brushed brass warmth & tailored drapery',
    filterCss: 'contrast(1.12) saturate(1.1) brightness(0.98) sepia(0.08)',
    tintOverlay: 'rgba(138, 108, 66, 0.14)',
  },
  {
    id: 'Scandinavian',
    label: 'Scandinavian',
    tagline: 'Pale ash wood, airy daylight & sage botanical touches',
    filterCss: 'contrast(1.01) saturate(0.95) brightness(1.08)',
    tintOverlay: 'rgba(218, 229, 219, 0.16)',
  },
  {
    id: 'Bohemian',
    label: 'Bohemian',
    tagline: 'Woven rattan, earthy terracotta & collected textiles',
    filterCss: 'contrast(1.05) saturate(1.16) sepia(0.12) brightness(1.02)',
    tintOverlay: 'rgba(181, 114, 78, 0.15)',
  },
];

export const COLOR_PALETTES = [
  {
    id: 'Warm Ivory & Sage',
    label: 'Warm Ivory & Sage',
    mood: 'Calm, botanical & sun-washed',
    swatches: ['#FAF8F4', '#E6E1D6', '#8DA590', '#4E6451'],
    wash: 'rgba(102, 126, 105, 0.14)',
  },
  {
    id: 'Charcoal & Linen',
    label: 'Charcoal & Linen',
    mood: 'Crisp editorial contrast',
    swatches: ['#F4F1EA', '#CBC4B8', '#565C57', '#222523'],
    wash: 'rgba(34, 37, 35, 0.10)',
  },
  {
    id: 'Terracotta & Sand',
    label: 'Terracotta & Sand',
    mood: 'Sun-baked clay & warm plaster',
    swatches: ['#F8F2E9', '#DFCBB5', '#B9785A', '#6E4634'],
    wash: 'rgba(185, 120, 90, 0.14)',
  },
  {
    id: 'Nordic Birch & Mist',
    label: 'Nordic Birch & Mist',
    mood: 'Airy daylight & soft slate',
    swatches: ['#F7F7F5', '#DCE3DF', '#B8A890', '#5E6E6B'],
    wash: 'rgba(180, 198, 191, 0.15)',
  },
  {
    id: 'Espresso & Champagne',
    label: 'Espresso & Champagne',
    mood: 'Timeless warmth & soft brass',
    swatches: ['#F5EFE4', '#D8C3A0', '#7B6148', '#332821'],
    wash: 'rgba(165, 134, 88, 0.13)',
  },
  {
    id: 'Olive & Travertine',
    label: 'Olive & Travertine',
    mood: 'Organic stone & muted foliage',
    swatches: ['#F4EFE6', '#D7CEC0', '#7C8768', '#3E4634'],
    wash: 'rgba(124, 135, 104, 0.15)',
  },
];

export const FURNITURE_OPTIONS = [
  'Curved Seating / Sofa',
  'Natural Oak Woodwork',
  'Statement Pendant Lighting',
  'Indoor Botanicals',
  'Hidden / Minimalist Storage',
  'Woven Wool or Jute Rug',
  'Ergonomic Desk / Task Zone',
  'Accent Lounge Chair',
];

export const BUDGET_TIERS = [
  {
    id: 'Essential ($1,000 - $3,000)',
    label: 'Essential',
    range: '$1,000 – $3,000',
    description: 'Paint, textiles, lighting refresh & key decor',
  },
  {
    id: 'Balanced ($3,000 - $8,000)',
    label: 'Balanced',
    range: '$3,000 – $8,000',
    description: 'Anchor furniture pieces, rug & layered lighting',
  },
  {
    id: 'Elevated ($8,000 - $20,000)',
    label: 'Elevated',
    range: '$8,000 – $20,000',
    description: 'Custom-feel furnishings, natural stone & drapery',
  },
  {
    id: 'Bespoke ($20,000+)',
    label: 'Bespoke',
    range: '$20,000+',
    description: 'Full millwork, architectural finishes & curated pieces',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Upload Your Room',
    description:
      'Choose any JPG, PNG, or WEBP photograph of your current space—or test with a built-in sample room.',
  },
  {
    step: '02',
    title: 'Pick Style & Palette',
    description:
      'Select your room type, design aesthetic, colour palette, furniture priorities, and comfort budget.',
  },
  {
    step: '03',
    title: 'Review Room Analysis',
    description:
      'Inspect real photo dimensions and colour tones alongside clearly labeled simulated spatial insights.',
  },
  {
    step: '04',
    title: 'Compare & Regenerate',
    description:
      'Explore an illustrative before-and-after concept board, switch comparison views, or regenerate fresh ideas.',
  },
];

export const SAMPLE_ROOMS = [
  {
    id: 'sample-living',
    label: 'Sample Living Room',
    url: './images/sample-room-before.jpg',
    defaultRoomType: 'Living Room',
  },
  {
    id: 'sample-bedroom',
    label: 'Sample Bedroom',
    url: './images/gallery-bedroom-after.jpg',
    defaultRoomType: 'Bedroom',
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'g1',
    title: 'Sunlit Ivory & Sage Sanctuary',
    roomType: 'Living Room',
    style: 'Modern',
    palette: 'Warm Ivory & Sage',
    image: './images/hero-living-room.jpg',
    beforeImage: './images/sample-room-before.jpg',
    summary:
      'Layered bouclé seating, warm limewash walls, and pale oak grounding create a calm architectural gathering space.',
  },
  {
    id: 'g2',
    title: 'Nordic Calm Primary Suite',
    roomType: 'Bedroom',
    style: 'Scandinavian',
    palette: 'Nordic Birch & Mist',
    image: './images/gallery-bedroom-after.jpg',
    beforeImage: './images/gallery-bedroom-after.jpg',
    beforeFilter: 'saturate(0.5) brightness(0.88) contrast(0.92)',
    summary:
      'Crisp organic linen bedding paired with warm ash woodwork, sculptural alabaster lighting, and soft sage accents.',
  },
  {
    id: 'g3',
    title: 'Sage Shaker & Marble Culinary Hub',
    roomType: 'Kitchen',
    style: 'Luxury',
    palette: 'Warm Ivory & Sage',
    image: './images/gallery-kitchen-after.jpg',
    beforeImage: './images/gallery-kitchen-after.jpg',
    beforeFilter: 'saturate(0.42) brightness(0.85) sepia(0.15)',
    summary:
      'Muted sage cabinetry meets veined ivory stone, unlacquered brass hardware, and curved oak counter seating.',
  },
  {
    id: 'g4',
    title: 'Quiet Plaster Study & Studio',
    roomType: 'Office',
    style: 'Minimalist',
    palette: 'Charcoal & Linen',
    image: './images/gallery-office-after.jpg',
    beforeImage: './images/gallery-office-after.jpg',
    beforeFilter: 'saturate(0.45) brightness(0.88) contrast(0.92)',
    summary:
      'Focused daylight alignment, uncluttered closed storage, and tactile natural wool softening acoustics.',
  },
  {
    id: 'g5',
    title: 'Earthy Collected Lounge',
    roomType: 'Living Room',
    style: 'Bohemian',
    palette: 'Terracotta & Sand',
    image: './images/gallery-bohemian-after.jpg',
    beforeImage: './images/sample-room-before.jpg',
    summary:
      'Warm clay undertones, woven natural fibers, and lush indoor greenery balanced against a clean ivory backdrop.',
  },
  {
    id: 'g6',
    title: 'Travertine Rest Retreat',
    roomType: 'Bedroom',
    style: 'Minimalist',
    palette: 'Olive & Travertine',
    image: './images/gallery-bedroom-after.jpg',
    beforeImage: './images/gallery-bedroom-after.jpg',
    beforeFilter: 'saturate(0.45) brightness(0.9)',
    summary:
      'Low-profile bed silhouette with soft indirect sconce lighting and breathable natural textiles.',
  },
];
