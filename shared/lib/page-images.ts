export interface PageImagePlan {
  hero: string
  feature: string[]
  gallery: string[]
  avatars: string[]
}

interface UnsplashPhoto {
  urls: {
    raw: string
  }
}

const UNSPLASH_QUERIES: Record<string, Record<string, string>> = {
  'electronics': {
    home:     'electronics store smartphones laptops dark',
    products: 'tech gadgets devices white background',
    cart:     'online shopping electronics checkout',
    checkout: 'online shopping payment electronics',
    default:  'electronics technology gadgets modern',
  },
  'fashion and clothing': {
    home:     'fashion clothing boutique stylish',
    products: 'clothing apparel hanging rack',
    cart:     'fashion shopping bags clothing',
    default:  'fashion style clothing modern',
  },
  'beauty and skincare': {
    home:     'skincare beauty products flatlay',
    products: 'cosmetics skincare bottles clean',
    default:  'beauty skincare cosmetics minimal',
  },
  'food and grocery': {
    home:     'grocery store fresh produce market',
    products: 'food ingredients vegetables fresh',
    default:  'food grocery fresh market',
  },
  'hotel booking': {
    home:    'luxury hotel lobby interior',
    booking: 'hotel room bed luxury',
    default: 'hotel room luxury accommodation',
  },
  'flight reservation': {
    home:    'airplane window seat travel',
    booking: 'airport terminal travel departure',
    default: 'airport travel aviation flight',
  },
  'restaurant': {
    home:    'restaurant interior dining ambiance',
    menu:    'food plating gourmet restaurant',
    default: 'restaurant food dining table',
  },
  'gym and fitness': {
    home:     'gym fitness equipment modern',
    services: 'workout training exercise weights',
    classes:  'fitness class group exercise',
    default:  'fitness gym workout health',
  },
  'fitness and health': {
    home:    'fitness health wellness exercise',
    default: 'health wellness fitness lifestyle',
  },
  'fitness classes': {
    home:    'fitness class yoga group workout',
    default: 'fitness class training exercise',
  },
  'ui/ux designer': {
    home:      'ui ux design interface minimal desk',
    portfolio: 'design mockup wireframe screen',
    default:   'design interface creative digital',
  },
  'web developer': {
    home:      'coding laptop developer workspace',
    portfolio: 'code screen programming dark',
    default:   'programming developer code tech',
  },
  'photographer': {
    home:      'camera photography studio professional',
    portfolio: 'photography print gallery wall',
    default:   'photography camera creative visual',
  },
  'tech and development': {
    home:    'technology blog laptop coffee desk',
    default: 'technology coding software blog',
  },
  'travel and lifestyle': {
    home:    'travel adventure mountains landscape',
    default: 'travel lifestyle adventure outdoor',
  },
  'marketing agency': {
    home:    'marketing agency creative team office',
    default: 'marketing advertising creative brand',
  },
  'real estate': {
    home:    'real estate modern house architecture',
    default: 'property real estate home building',
  },
  'law firm': {
    home:    'law firm office professional serious',
    default: 'legal office professional corporate',
  },
  'gym and fitness center': {
    home:    'gym fitness center modern equipment',
    default: 'gym fitness workout training',
  },
  'restaurant and cafe': {
    home:    'cafe restaurant cozy interior coffee',
    default: 'cafe restaurant food ambiance',
  },
  'project management': {
    home:      'project management team collaboration',
    dashboard: 'analytics dashboard data charts',
    default:   'software project management productivity',
  },
  'crm and sales': {
    home:      'crm sales team business meeting',
    dashboard: 'sales dashboard charts analytics',
    default:   'sales crm business relationship',
  },
  'analytics': {
    home:      'data analytics charts graphs dashboard',
    dashboard: 'data visualization charts metrics',
    default:   'analytics data visualization charts',
  },
  'hr and payroll': {
    home:    'hr human resources office team',
    default: 'human resources payroll office',
  },
  'finance': {
    home:    'finance banking money investment',
    default: 'financial money business investment',
  },
  'online coding courses': {
    home:    'online learning coding course laptop',
    courses: 'programming course education screen',
    default: 'education coding programming course',
  },
  'language learning': {
    home:    'language learning books study desk',
    default: 'language education learning study',
  },
  'school or university': {
    home:    'university campus students education',
    default: 'school education campus learning',
  },
}

const TYPE_FALLBACK: Record<string, string> = {
  ecommerce:  'ecommerce online store shopping products',
  booking:    'booking reservation travel service',
  portfolio:  'portfolio creative work showcase',
  blog:       'blog writing content articles desk',
  business:   'business corporate professional office',
  saas:       'software saas dashboard technology',
  education:  'education learning knowledge classroom',
  custom:     'modern website professional clean',
}

function getQuery(niche: string, pageName: string, websiteType: string): string {
  const normalizedNiche = niche.toLowerCase()
  const normalizedPage  = pageName.toLowerCase().replace(/[-\s]+/g, ' ')

  const nicheQueries = UNSPLASH_QUERIES[normalizedNiche]
  if (nicheQueries) {
    for (const key of Object.keys(nicheQueries)) {
      if (key !== 'default' && normalizedPage.includes(key)) {
        return nicheQueries[key]
      }
    }
    return nicheQueries.default
  }

  return TYPE_FALLBACK[websiteType.toLowerCase()] || 'modern professional website clean'
}

// Reliable Picsum fallback — consistent per query+index
function picsumFallback(query: string, width: number, height: number, index: number): string {
  const seed = encodeURIComponent(`${query}-${index}`)
  return `https://picsum.photos/seed/${seed}/${width}/${height}`
}

async function fetchUnsplashImages(
  query: string,
  count: number,
  width: number,
  height: number
): Promise<string[]> {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY

  if (!accessKey) {
    // No API key — fall back to Picsum for all
    return Array.from({ length: count }, (_, i) => picsumFallback(query, width, height, i))
  }

  try {
    const res = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&count=${count}&orientation=landscape`,
      {
        headers: { Authorization: `Client-ID ${accessKey}` },
        next: { revalidate: 3600 }, // cache for 1 hour
      }
    )

    if (!res.ok) throw new Error(`Unsplash API error: ${res.status}`)

    const data = await res.json() as UnsplashPhoto | UnsplashPhoto[]
    const photos = Array.isArray(data) ? data : [data]

    return photos.map((photo) =>
      `${photo.urls.raw}&w=${width}&h=${height}&fit=crop&auto=format`
    )
  } catch (err) {
    console.warn("[Dexter] Unsplash fetch failed, using Picsum fallback:", err)
    return Array.from({ length: count }, (_, i) => picsumFallback(query, width, height, i))
  }
}

function avatarUrl(seed: string, variant: number): string {
  const hash = seed.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0)
    return a & a
  }, 0)
  const imageId = (Math.abs(hash + variant) % 70) + 1
  return `https://i.pravatar.cc/300?img=${imageId}`
}

export async function getPageImagePlan(
  niche: string,
  pageName: string,
  websiteType: string
): Promise<PageImagePlan> {
  const query = getQuery(niche, pageName, websiteType)

  // Fetch hero + feature (4 images at 1200x800) and gallery (4 images at 900x700) in parallel
  const [heroAndFeature, gallery] = await Promise.all([
    fetchUnsplashImages(query, 4, 1200, 800),
    fetchUnsplashImages(query, 4, 900, 700),
  ])

  return {
    hero:    heroAndFeature[0],
    feature: heroAndFeature.slice(1),   // [1], [2], [3]
    gallery,
    avatars: [
      avatarUrl(`${niche}-${pageName}`, 1),
      avatarUrl(`${niche}-${pageName}`, 2),
      avatarUrl(`${niche}-${pageName}`, 3),
      avatarUrl(`${niche}-${pageName}`, 4),
    ],
  }
}
