export const CANONICAL_ORIGIN = 'https://solemate.co.ke';

export function normalizePath(path: string): string {
  if (!path || path === '/') return '/';
  const cleaned = path.split('?')[0].split('#')[0].trim();
  if (!cleaned || cleaned === '/') return '/';
  const withLeading = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return withLeading.replace(/\/+$/, '') || '/';
}

export function buildCanonicalUrl(path = '/'): string {
  const normalized = normalizePath(path);
  return normalized === '/' ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${normalized}`;
}

export function resolveAbsoluteUrl(urlOrPath?: string): string | undefined {
  if (!urlOrPath || typeof urlOrPath !== 'string') return undefined;
  const trimmed = urlOrPath.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${CANONICAL_ORIGIN}${normalized}`;
}

export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function slugifyCategory(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface CollectionSeoMeta {
  slug: string;
  label: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  filterType: 'all' | 'gender' | 'category';
  filterValue: string;
}

const KNOWN_COLLECTIONS: Record<string, CollectionSeoMeta> = {
  all: {
    slug: '',
    label: 'All Footwear',
    h1: 'Shop Sneakers & Footwear Online in Kenya',
    title: 'Shop Sneakers & Footwear in Kenya',
    description:
      'Browse sneakers, running shoes, lifestyle trainers, and boots at Solemate Kenya. Check available sizes, KES pricing, and Nairobi & countrywide delivery.',
    intro:
      'Explore our full footwear catalog available in Kenya. Filter by style, gender, color, brand, or budget in KES, with Nairobi dispatch and countrywide delivery options.',
    filterType: 'all',
    filterValue: 'All',
  },
  men: {
    slug: 'men',
    label: "Men's Footwear",
    h1: "Men's Sneakers & Shoes in Kenya",
    title: "Men's Sneakers & Shoes in Kenya",
    description:
      "Shop men's sneakers, running shoes, boots, and everyday casual footwear at Solemate Kenya. Compare sizes and KES prices with M-Pesa checkout.",
    intro:
      "Discover men's footwear designed for daily Nairobi commutes, weekend street style, and active wear. View real stock availability, US/EU sizing, and KES prices.",
    filterType: 'gender',
    filterValue: 'Men',
  },
  women: {
    slug: 'women',
    label: "Women's Footwear",
    h1: "Women's Sneakers & Shoes in Kenya",
    title: "Women's Sneakers & Shoes in Kenya",
    description:
      "Shop women's sneakers, lifestyle trainers, and casual shoes at Solemate Kenya. Check available colorways, sizing, and delivery across Kenya.",
    intro:
      "Browse women's sneakers and versatile everyday silhouettes suited for work, travel, and training across Kenya. Compare colorways and sizes in stock.",
    filterType: 'gender',
    filterValue: 'Women',
  },
  kids: {
    slug: 'kids',
    label: "Kids' Footwear",
    h1: "Kids' Sneakers & Shoes in Kenya",
    title: "Kids' Sneakers & Shoes in Kenya",
    description:
      "Explore durable kids' sneakers and everyday shoes at Solemate Kenya. Check available sizes and delivery options across Nairobi and Kenya.",
    intro:
      "Find comfortable, easy-to-wear sneakers for kids and juniors, built for school runs, play, and weekend outings.",
    filterType: 'gender',
    filterValue: 'Kids',
  },
  unisex: {
    slug: 'unisex',
    label: 'Unisex Footwear',
    h1: 'Unisex Sneakers & Trainers in Kenya',
    title: 'Unisex Sneakers & Footwear in Kenya',
    description:
      'Shop unisex sneakers and versatile footwear styles in Kenya at Solemate. View full US/EU sizing and KES pricing online.',
    intro:
      'Versatile unisex sneakers and street classics available across a wide range of EU and US sizes.',
    filterType: 'gender',
    filterValue: 'Unisex',
  },
  sneakers: {
    slug: 'sneakers',
    label: 'Sneakers',
    h1: 'Sneakers Online in Kenya',
    title: 'Buy Sneakers Online in Kenya',
    description:
      'Shop low-top, mid-top, and high-top sneakers at Solemate Kenya. Inspect product photos, check KES pricing, and order with M-Pesa checkout.',
    intro:
      'Browse court-inspired classics, retro basketball silhouettes, and everyday streetwear sneakers stocked for delivery in Nairobi and nationwide.',
    filterType: 'category',
    filterValue: 'Sneakers',
  },
  running: {
    slug: 'running',
    label: 'Running & Sports Shoes',
    h1: 'Running & Sports Shoes in Kenya',
    title: 'Running & Sports Shoes in Kenya',
    description:
      'Find breathable running shoes and athletic trainers at Solemate Kenya. Compare cushioned midsoles, available sizes, and KES prices.',
    intro:
      'Shop lightweight running and training footwear with breathable uppers and responsive cushioning for road runs, gym sessions, and active routines.',
    filterType: 'category',
    filterValue: 'Running',
  },
  lifestyle: {
    slug: 'lifestyle',
    label: 'Lifestyle & Casual Shoes',
    h1: 'Lifestyle & Casual Shoes in Kenya',
    title: 'Lifestyle & Casual Shoes in Kenya',
    description:
      'Explore clean lifestyle sneakers and casual shoes at Solemate Kenya. Easy everyday pairs with M-Pesa checkout and Kenya-wide delivery.',
    intro:
      'Clean, versatile lifestyle shoes built to pair effortlessly with denim, chinos, or relaxed everyday outfits.',
    filterType: 'category',
    filterValue: 'Lifestyle',
  },
  boots: {
    slug: 'boots',
    label: 'Boots',
    h1: 'Boots & Rugged Footwear in Kenya',
    title: 'Boots & Leather Footwear in Kenya',
    description:
      'Shop durable casual and utility boots at Solemate Kenya. View materials, outsole details, and KES pricing online.',
    intro:
      'Sturdy boots crafted for rainy Nairobi days, outdoor travel, and smart-casual wear with rugged traction outsoles.',
    filterType: 'category',
    filterValue: 'Boots',
  },
  skate: {
    slug: 'skate',
    label: 'Skate Shoes',
    h1: 'Skate Shoes in Kenya',
    title: 'Skate & Canvas Sneakers in Kenya',
    description:
      'Browse durable vulcanized skate shoes and everyday canvas sneakers at Solemate Kenya.',
    intro:
      'Flat-sole skate shoes with reinforced uppers and grippy rubber outsoles for board feel and laid-back daily wear.',
    filterType: 'category',
    filterValue: 'Skate',
  },
  casual: {
    slug: 'casual',
    label: 'Casual Shoes',
    h1: 'Casual Footwear in Kenya',
    title: 'Casual Footwear in Kenya',
    description:
      'Shop everyday casual shoes and low-profile sneakers at Solemate Kenya with fast Nairobi delivery and countrywide courier shipping.',
    intro:
      'Everyday slip-ons, low-profile trainers, and smart-casual footwear made for comfortable all-day wear.',
    filterType: 'category',
    filterValue: 'Casual',
  },
};

export function getCollectionMetaBySlug(slug?: string): CollectionSeoMeta {
  if (!slug) return KNOWN_COLLECTIONS.all;
  const cleanSlug = slugifyCategory(slug);
  if (KNOWN_COLLECTIONS[cleanSlug]) {
    return KNOWN_COLLECTIONS[cleanSlug];
  }
  const readable = slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    slug: cleanSlug,
    label: readable,
    h1: `${readable} Footwear in Kenya`,
    title: `${readable} Shoes & Footwear in Kenya`,
    description: `Browse ${readable.toLowerCase()} shoes available at Solemate Kenya. Check current stock, available sizes, and KES pricing online.`,
    intro: `Explore ${readable.toLowerCase()} styles currently stocked at Solemate Kenya, with Nairobi dispatch and countrywide delivery options.`,
    filterType: 'category',
    filterValue: readable,
  };
}

export function getCanonicalShopPath(params: {
  collectionSlug?: string;
  gender?: string | null;
  category?: string | null;
}): string {
  if (params.collectionSlug) {
    const clean = slugifyCategory(params.collectionSlug);
    return clean ? `/shop/${clean}` : '/shop';
  }
  if (params.gender && params.gender !== 'All') {
    return `/shop/${slugifyCategory(params.gender)}`;
  }
  if (params.category && params.category !== 'All') {
    return `/shop/${slugifyCategory(params.category)}`;
  }
  return '/shop';
}

export const PRIMARY_COLLECTION_LINKS = [
  { label: 'All Footwear', to: '/shop', slug: '' },
  { label: 'Men', to: '/shop/men', slug: 'men' },
  { label: 'Women', to: '/shop/women', slug: 'women' },
  { label: 'Kids', to: '/shop/kids', slug: 'kids' },
  { label: 'Sneakers', to: '/shop/sneakers', slug: 'sneakers' },
  { label: 'Running', to: '/shop/running', slug: 'running' },
  { label: 'Lifestyle', to: '/shop/lifestyle', slug: 'lifestyle' },
  { label: 'Boots', to: '/shop/boots', slug: 'boots' },
];
