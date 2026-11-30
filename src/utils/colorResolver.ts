import type { CSSProperties } from 'react';

const NAMED_FOOTWEAR_COLORS: Record<string, string> = {
  black: '#18181b',
  jet: '#111113',
  obsidian: '#18181b',
  onyx: '#1c1917',
  ebony: '#1f2937',
  tripleblack: '#09090b',
  white: '#ffffff',
  triplewhite: '#ffffff',
  offwhite: '#f5f5f0',
  sail: '#f4efe6',
  cream: '#f3ead8',
  ivory: '#faf7f0',
  chalk: '#f2f0eb',
  bone: '#e7e0d3',
  beige: '#d6c6b2',
  sand: '#d8c3a5',
  khaki: '#c3b091',
  tan: '#c69c6d',
  camel: '#b88655',
  wheat: '#d6a461',
  gum: '#b97f4c',
  caramel: '#a96836',
  cognac: '#8c4a27',
  brown: '#6f422b',
  mocha: '#6b4c3b',
  chocolate: '#4e3124',
  espresso: '#3b241c',
  taupe: '#8b7d70',
  grey: '#8e9299',
  gray: '#8e9299',
  lightgrey: '#d1d5db',
  lightgray: '#d1d5db',
  darkgrey: '#4b5563',
  darkgray: '#4b5563',
  ash: '#9ca3af',
  slate: '#64748b',
  charcoal: '#374151',
  smoke: '#6b7280',
  wolfgrey: '#9ca3af',
  coolgrey: '#7c828d',
  silver: '#c4c7ce',
  metallic: '#b8bcc4',
  platinum: '#d4d4d8',
  red: '#dc2626',
  crimson: '#b91c1c',
  scarlet: '#ef4444',
  cherry: '#be123c',
  gymred: '#cc1f2f',
  universityred: '#c8102e',
  infrared: '#ff3b30',
  burgundy: '#7f1d1d',
  maroon: '#6d1a26',
  wine: '#6b1d2f',
  oxblood: '#5c141d',
  pink: '#ec4899',
  hotpink: '#db2777',
  rose: '#f43f5e',
  blush: '#f5b7c4',
  pastelpink: '#f9a8d4',
  salmon: '#fa8072',
  coral: '#fb7185',
  peach: '#fdbba7',
  magenta: '#c026d3',
  fuchsia: '#d946ef',
  orange: '#f97316',
  tangerine: '#fb923c',
  burntorange: '#c2410c',
  rust: '#b45309',
  terracotta: '#c2593f',
  amber: '#f59e0b',
  copper: '#b87333',
  bronze: '#a46a34',
  yellow: '#eab308',
  lemon: '#facc15',
  mustard: '#ca8a04',
  gold: '#d4af37',
  volt: '#c4f000',
  neon: '#a3e635',
  neongreen: '#84cc16',
  lime: '#84cc16',
  green: '#16a34a',
  forest: '#14532d',
  forestgreen: '#166534',
  pine: '#15803d',
  kelly: '#15803d',
  emerald: '#10b981',
  mint: '#6ee7b7',
  sage: '#84a98c',
  olive: '#6b7038',
  army: '#4d5336',
  camo: '#55613e',
  teal: '#0d9488',
  turquoise: '#14b8a6',
  aqua: '#22d3ee',
  cyan: '#06b6d4',
  blue: '#2563eb',
  royal: '#1d4ed8',
  royalblue: '#1d4ed8',
  cobalt: '#1e40af',
  navy: '#1e3a5f',
  darkblue: '#172554',
  midnight: '#1e293b',
  sky: '#38bdf8',
  skyblue: '#38bdf8',
  ice: '#bae6fd',
  iceblue: '#bae6fd',
  babyblue: '#7dd3fc',
  carolina: '#56a0d3',
  unc: '#56a0d3',
  denim: '#3b6ea5',
  indigo: '#4f46e5',
  purple: '#7e22ce',
  violet: '#7c3aed',
  lavender: '#c4b5fd',
  lilac: '#d8b4fe',
  plum: '#6b21a8',
  grape: '#7e22ce',
};

const MULTI_COLOR_ALIASES: Record<string, string[]> = {
  bred: ['#18181b', '#dc2626'],
  panda: ['#ffffff', '#18181b'],
  chicago: ['#dc2626', '#ffffff', '#18181b'],
  concord: ['#ffffff', '#18181b', '#4338ca'],
  shattered: ['#f97316', '#18181b', '#ffffff'],
  zebra: ['#ffffff', '#18181b'],
  rainbow: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'],
  multicolor: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'],
  multi: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6'],
  tie: ['#ec4899', '#f59e0b', '#06b6d4', '#8b5cf6'],
  tiedye: ['#ec4899', '#f59e0b', '#06b6d4', '#8b5cf6'],
  iridescent: ['#06b6d4', '#a855f7', '#ec4899'],
};

const BLACK_INTENT_KEYWORDS = ['black', 'obsidian', 'onyx', 'jet', 'ebony', 'bred', 'panda', 'shadow', 'noir', 'dark'];

function normalizeHex(hex?: string): string | null {
  if (!hex) return null;
  const trimmed = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed.toLowerCase().split('');
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return null;
}

function isBlackHex(hex: string | null): boolean {
  if (!hex) return false;
  return hex === '#000000' || hex === '#000';
}

function lookupSingleToken(raw: string): string | null {
  const compact = raw.toLowerCase().replace(/[^a-z]/g, '');
  if (!compact) return null;
  if (NAMED_FOOTWEAR_COLORS[compact]) return NAMED_FOOTWEAR_COLORS[compact];

  // Partial word matching for descriptive names like "Forest Green", "Crimson Red"
  const words = raw
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (let i = 0; i < words.length - 1; i++) {
    const pair = words[i] + words[i + 1];
    if (NAMED_FOOTWEAR_COLORS[pair]) return NAMED_FOOTWEAR_COLORS[pair];
  }

  for (let i = words.length - 1; i >= 0; i--) {
    if (NAMED_FOOTWEAR_COLORS[words[i]]) return NAMED_FOOTWEAR_COLORS[words[i]];
  }

  return null;
}

/**
 * Resolves 1 or more real CSS hex colors from a colorway name and optional stored hex.
 * Automatically replaces stale/default `#000000` hexes when the color name isn't black,
 * and splits multi-color names (e.g., "Black / Red", "White & Blue") into distinct swatches.
 */
export function resolveColorSwatches(name?: string, explicitHex?: string): string[] {
  const cleanName = (name || '').trim();
  const lowerCompact = cleanName.toLowerCase().replace(/[^a-z]/g, '');
  const normalizedHex = normalizeHex(explicitHex);

  if (MULTI_COLOR_ALIASES[lowerCompact]) {
    return MULTI_COLOR_ALIASES[lowerCompact];
  }

  // Split by common multi-color separators: /, &, +, comma, " and ", " with ", "-"
  const segments = cleanName
    .split(/\s*(?:\/|&|\+|,|\band\b|\bwith\b|-)\s*/i)
    .map(s => s.trim())
    .filter(Boolean);

  const resolvedFromSegments: string[] = [];
  for (const seg of segments) {
    const compactSeg = seg.toLowerCase().replace(/[^a-z]/g, '');
    if (MULTI_COLOR_ALIASES[compactSeg]) {
      for (const aliasHex of MULTI_COLOR_ALIASES[compactSeg]) {
        if (!resolvedFromSegments.includes(aliasHex)) resolvedFromSegments.push(aliasHex);
      }
      continue;
    }
    const found = lookupSingleToken(seg);
    if (found && !resolvedFromSegments.includes(found)) {
      resolvedFromSegments.push(found);
    }
  }

  // Also check space-separated color pairs if no separator was used (e.g. "Black White" or "Red Gold")
  if (resolvedFromSegments.length <= 1 && cleanName) {
    const words = cleanName
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const wordMatches: string[] = [];
    for (let i = 0; i < words.length; i++) {
      if (i < words.length - 1) {
        const pairHex = NAMED_FOOTWEAR_COLORS[words[i] + words[i + 1]];
        if (pairHex) {
          if (!wordMatches.includes(pairHex)) wordMatches.push(pairHex);
          i += 1;
          continue;
        }
      }
      const singleHex = NAMED_FOOTWEAR_COLORS[words[i]];
      if (singleHex && !wordMatches.includes(singleHex)) {
        wordMatches.push(singleHex);
      }
    }
    if (wordMatches.length >= 2) {
      return wordMatches.slice(0, 4);
    }
  }

  if (resolvedFromSegments.length >= 2) {
    return resolvedFromSegments.slice(0, 4);
  }

  const nameSuggestsBlack = BLACK_INTENT_KEYWORDS.some(k => cleanName.toLowerCase().includes(k));

  // If explicit hex is valid AND either it isn't stale #000000 OR the name actually says black
  if (normalizedHex && (!isBlackHex(normalizedHex) || nameSuggestsBlack)) {
    return [normalizedHex];
  }

  if (resolvedFromSegments.length === 1) {
    return resolvedFromSegments;
  }

  const fallbackSingle = lookupSingleToken(cleanName);
  if (fallbackSingle) {
    return [fallbackSingle];
  }

  if (normalizedHex && !isBlackHex(normalizedHex)) {
    return [normalizedHex];
  }

  // If no named match at all and name is unknown, show neutral warm stone/zinc or explicit hex if black
  return [normalizedHex && nameSuggestsBlack ? normalizedHex : '#d4d4d8'];
}

export function getPrimaryHexForColorName(name: string, fallback = '#18181b'): string {
  const clean = name.trim();
  if (!clean) return fallback;
  const swatches = resolveColorSwatches(clean);
  return swatches[0] || fallback;
}

export function getColorSwatchStyle(name?: string, explicitHex?: string): CSSProperties {
  const swatches = resolveColorSwatches(name, explicitHex);

  if (swatches.length === 1) {
    return { backgroundColor: swatches[0] };
  }

  const step = 100 / swatches.length;
  const stops = swatches
    .map((hex, idx) => {
      const start = (idx * step).toFixed(2);
      const end = ((idx + 1) * step).toFixed(2);
      return `${hex} ${start}%, ${hex} ${end}%`;
    })
    .join(', ');

  return {
    backgroundImage: `linear-gradient(135deg, ${stops})`,
  };
}

export function hasLightColorSwatch(name?: string, explicitHex?: string): boolean {
  const swatches = resolveColorSwatches(name, explicitHex);
  return swatches.some(hex => {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.82;
  });
}
