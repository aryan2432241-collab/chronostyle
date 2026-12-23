import { Product, LensOption, VisionType, HomeCategory } from './types/index.js';

// Watch customization, strap upgrade & warranty care packages
export const VISION_TYPES: VisionType[] = [
  {
    id: 'standard_box',
    name: 'Standard Edition',
    description: 'Watch with original factory strap & standard box.',
    packages: [
      {
        id: 'standard_watch_pkg',
        name: 'Standard Watch Box',
        price: 0,
        description: 'Original watch with standard brand box and 1-year warranty.',
        features: ['Original Watch', 'Brand Presentation Box', '1-Year Movement Warranty']
      }
    ]
  },
  {
    id: 'strap_upgrade',
    name: 'Strap Upgrade',
    description: 'Add a spare Italian leather or stainless steel strap.',
    packages: [
      {
        id: 'strap_leather',
        name: 'Italian Leather Spare Strap',
        price: 799,
        description: 'Hand-stitched full-grain leather strap with quick-release pins.',
        features: ['Genuine Leather', 'Quick-Release Pins', 'Stainless Buckle', 'Fitting Tool Included'],
        isBestSeller: true
      },
      {
        id: 'strap_milanese',
        name: 'Brushed Steel Mesh Strap',
        price: 1199,
        description: 'Breathable 316L stainless steel Milanese mesh bracelet.',
        features: ['316L Steel', 'Sweat Resistant', 'Micro-Adjust Clasp', 'Scratch Resistant']
      }
    ]
  },
  {
    id: 'warranty_care',
    name: 'Extended Warranty & Care',
    description: 'Extra movement protection and professional servicing.',
    packages: [
      {
        id: 'care_2yr',
        name: '2-Year Shield Plan',
        price: 999,
        description: 'Covers battery replacement, sealing check, and internal servicing.',
        features: ['2-Year Extended Cover', 'Free Battery Swap', 'Water-Seal Test'],
        isBestSeller: true
      },
      {
        id: 'care_concierge',
        name: 'Luxury Concierge Care',
        price: 2499,
        description: '3-year comprehensive protection with doorstep pickup & polishing.',
        features: ['3-Year Full Cover', 'Annual Polishing', 'Doorstep Service', 'Priority Support']
      }
    ]
  },
  {
    id: 'gift_edition',
    name: 'Luxury Gift Edition',
    description: 'Premium collector box, microfiber cloth & gift message.',
    packages: [
      {
        id: 'gift_signature',
        name: 'Signature Gift Box',
        price: 599,
        description: 'Velvet-lined hardwood box with personalized greeting card.',
        features: ['Hardwood Gift Box', 'Personalized Card', 'Microfiber Cloth', 'Gift Wrapping']
      },
      {
        id: 'gift_winder',
        name: 'Collector Travel Case + Kit',
        price: 1899,
        description: 'Leather travel watch roll plus complete cleaning & strap tool kit.',
        features: ['Leather Travel Roll', 'Spring-Bar Tool', 'Polishing Cloth', 'Greeting Card'],
        isBestSeller: true
      }
    ]
  }
];

// Legacy flat list kept for backward compatibility across Cart / Invoices
export const LENS_OPTIONS: LensOption[] = [
  { id: 'standard_watch_pkg', name: 'Standard Watch Box', price: 0, description: 'Original watch with standard box & 1-year warranty.' },
  { id: 'strap_leather', name: 'Italian Leather Spare Strap', price: 799, description: 'Quick-release full-grain leather spare strap.' },
  { id: 'care_2yr', name: '2-Year Shield Plan', price: 999, description: 'Extended warranty with free battery & seal check.' },
  { id: 'gift_signature', name: 'Signature Gift Box', price: 599, description: 'Hardwood presentation box with personalized card.' },
  { id: 'gift_winder', name: 'Collector Travel Case + Kit', price: 1899, description: 'Leather travel roll plus strap tool & cleaning kit.' },
];

export const MOCK_USER = {
  id: 'u123',
  name: 'Rahul Sharma',
  email: 'rahul@example.com',
  role: 'user'
};

// Curated watch catalog — every product has verified imagery, pricing, specs & unique description
export const DEFAULT_WATCH_PRODUCTS: Product[] = [
  // ===================== LUXURY WATCHES (17) =====================
  {
    id: 'lux_1',
    name: 'Aurelius Chronomaster Automatic',
    price: 42999,
    category: 'men',
    type: 'luxury-watches',
    shape: 'round',
    rating: 4.9,
    reviews: 84,
    brand: 'Aurelius Geneve',
    size: 'large',
    stock: 12,
    colors: ['silver', 'black'],
    image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop'
    ],
    description: 'Powered by a 28,800 vph Swiss-grade self-winding automatic movement with a 42-hour power reserve. Crafted in brushed 316L stainless steel with a domed anti-reflective sapphire crystal, exhibition case back, sunburst slate dial, and 10 ATM water resistance.'
  },
  {
    id: 'lux_2',
    name: 'Sovereign Rose Gold Dress',
    price: 36500,
    category: 'men',
    type: 'luxury-watches',
    shape: 'round',
    rating: 4.8,
    reviews: 62,
    brand: 'Maison Noir',
    size: 'medium',
    stock: 9,
    colors: ['rose-gold', 'brown'],
    image: 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop'
    ],
    description: 'An ultra-slim 40 mm dress timepiece wrapped in 18K rose-gold PVD finish with hand-applied baton indices, sweeping blue-steel seconds hand, and a stitched alligator-embossed calfskin leather strap. Sapphire glass front and back.'
  },
  {
    id: 'lux_3',
    name: 'Helvetia Emerald Diver Pro',
    price: 54999,
    category: 'men',
    type: 'luxury-watches',
    shape: 'octagonal',
    rating: 4.9,
    reviews: 118,
    brand: 'Helvetia',
    size: 'large',
    stock: 7,
    colors: ['silver', 'green'],
    image: 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?w=800&auto=format&fit=crop'
    ],
    description: 'Built for both boardroom and ocean depth, this luxury diver features a unidirectional ceramic bezel, screw-down crown, 20 ATM water resistance, Swiss Super-LumiNova markers, and a solid-link stainless steel bracelet with diver extension.'
  },
  {
    id: 'lux_4',
    name: 'Imperial Skeleton Reserve',
    price: 68500,
    category: 'unisex',
    type: 'luxury-watches',
    shape: 'tonneau',
    rating: 4.9,
    reviews: 47,
    brand: 'ChronoStyle Privé',
    size: 'large',
    stock: 5,
    colors: ['black', 'gold'],
    image: 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&auto=format&fit=crop'
    ],
    description: 'Showcase mechanical artistry with an open-worked skeleton dial revealing beveled bridges and a golden balance wheel. Curved tonneau titanium case, 60-hour twin-barrel reserve, FKM luxury rubber strap, and anti-scratch sapphire crystal.'
  },
  {
    id: 'lux_5',
    name: 'Celeste Mother-of-Pearl',
    price: 38999,
    category: 'women',
    type: 'luxury-watches',
    shape: 'oval',
    rating: 4.8,
    reviews: 53,
    brand: 'Maison Lumière',
    size: 'small',
    stock: 14,
    colors: ['rose-gold', 'white'],
    image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1549972574-8e3e1ed6a347?w=800&auto=format&fit=crop'
    ],
    description: 'Graceful 32 mm oval silhouette accented by an iridescent natural mother-of-pearl dial and 12 hand-set crystal hour markers. High-precision Swiss Ronda movement, sapphire glass, and a silky butterfly-clasp bracelet.'
  },
  {
    id: 'lux_6',
    name: 'Vanguard Midnight GMT',
    price: 49999,
    category: 'unisex',
    type: 'luxury-watches',
    shape: 'cushion',
    rating: 4.8,
    reviews: 71,
    brand: 'Aurelius Geneve',
    size: 'medium',
    stock: 8,
    colors: ['navy', 'silver'],
    image: 'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800&auto=format&fit=crop'
    ],
    description: 'Designed for international travelers with an independent 24-hour GMT hand and bi-directional day/night ceramic bezel. Cushion-shaped 41 mm steel case, luminous indices, quick-release steel bracelet, and 10 ATM rating.'
  },
  {
    id: 'lux_7',
    name: 'Opulence Petite Diamond',
    price: 45500,
    category: 'women',
    type: 'luxury-watches',
    shape: 'round',
    rating: 4.9,
    reviews: 39,
    brand: 'Maison Lumière',
    size: 'small',
    stock: 10,
    colors: ['gold', 'silver'],
    image: 'https://images.unsplash.com/photo-1549972574-8e3e1ed6a347?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1549972574-8e3e1ed6a347?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop'
    ],
    description: 'Refined two-tone gold and steel jewelry watch with a fluted bezel, guilloché silver dial, and sapphire crystal. Water-resistant to 5 ATM and delivered in a velvet collector box with serialized authenticity card.'
  },
  {
    id: 'lux_8',
    name: 'Monarch Chronograph Heritage',
    price: 59999,
    category: 'men',
    type: 'luxury-watches',
    shape: 'round',
    rating: 5.0,
    reviews: 95,
    brand: 'ChronoStyle Privé',
    size: 'large',
    stock: 6,
    colors: ['black', 'silver'],
    image: 'https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800&auto=format&fit=crop'
    ],
    description: 'A flagship column-wheel mechanical chronograph with tri-compax sub-dials, engraved tachymeter bezel, and hand-finished rotor visible through sapphire crystal. Paired with an Italian Bridle leather strap and deployant clasp.'
  },
  {
    id: 'lux_9',
    name: 'Geneva Moonphase Perpetual',
    price: 78999,
    category: 'men',
    type: 'luxury-watches',
    shape: 'round',
    rating: 4.9,
    reviews: 41,
    brand: 'Helvetia',
    size: 'medium',
    stock: 4,
    colors: ['navy', 'rose-gold'],
    image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800&auto=format&fit=crop'
    ],
    description: 'Astronomical moonphase complication set against a deep aventurine night-sky disc. Features pointer date, month aperture, 50-hour automatic caliber, and hand-glazed midnight alligator leather strap.'
  },
  {
    id: 'lux_10',
    name: 'Obsidian Ceramic Submariner',
    price: 62499,
    category: 'men',
    type: 'luxury-watches',
    shape: 'octagonal',
    rating: 4.8,
    reviews: 69,
    brand: 'Maison Noir',
    size: 'large',
    stock: 8,
    colors: ['black', 'gunmetal'],
    image: 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800&auto=format&fit=crop'
    ],
    description: 'Full matte-black sintered ceramic case and bracelet with helium escape valve, 30 ATM professional dive rating, ceramic bezel insert with platinum numerals, and COSC-grade automatic accuracy.'
  },
  {
    id: 'lux_11',
    name: 'Aurelia Champagne Tonneau',
    price: 47999,
    category: 'women',
    type: 'luxury-watches',
    shape: 'tonneau',
    rating: 4.9,
    reviews: 34,
    brand: 'Maison Lumière',
    size: 'small',
    stock: 11,
    colors: ['gold', 'white'],
    image: 'https://images.unsplash.com/photo-1549972574-8e3e1ed6a347?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1549972574-8e3e1ed6a347?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800&auto=format&fit=crop'
    ],
    description: 'Ergonomically curved tonneau case crafted in satin champagne gold with sun-ray textured dial, blued Breguet hands, and sapphire cabochon crown. Finished on a supple pearl calfskin strap.'
  },
  {
    id: 'lux_12',
    name: 'Belmont Platinum Dress',
    price: 89500,
    category: 'unisex',
    type: 'luxury-watches',
    shape: 'rectangle',
    rating: 5.0,
    reviews: 27,
    brand: 'ChronoStyle Privé',
    size: 'medium',
    stock: 3,
    colors: ['silver', 'black'],
    image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop'
    ],
    description: 'Art Deco rectangular dress watch housed in platinum-plated 316L steel with crisp ivory enamel dial, small-seconds sub-register at 6 o’clock, and ultra-flat manual-wind mechanical movement.'
  },
  {
    id: 'lux_13',
    name: 'Yachtmaster Regatta Blue',
    price: 57999,
    category: 'men',
    type: 'luxury-watches',
    shape: 'round',
    rating: 4.8,
    reviews: 58,
    brand: 'Aurelius Geneve',
    size: 'large',
    stock: 9,
    colors: ['navy', 'silver'],
    image: 'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800&auto=format&fit=crop'
    ],
    description: 'Nautical luxury chronograph featuring a countdown regatta bezel, deep oceanic sunburst dial, luminescent Mercedes hands, triple-gasket screw crown, and marine-grade brushed oyster bracelet.'
  },
  {
    id: 'lux_14',
    name: 'Tourbillon Noir Limited',
    price: 98500,
    category: 'men',
    type: 'luxury-watches',
    shape: 'cushion',
    rating: 5.0,
    reviews: 19,
    brand: 'ChronoStyle Privé',
    size: 'large',
    stock: 2,
    colors: ['black', 'gold'],
    image: 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800&auto=format&fit=crop'
    ],
    description: 'Numbered collector edition featuring an exposed flying tourbillon cage at 6 o’clock, 72-hour power reserve indicator, DLC-coated titanium cushion case, and hand-stitched carbon-weave strap.'
  },
  {
    id: 'lux_15',
    name: 'Emerald Guilloché Royale',
    price: 44999,
    category: 'women',
    type: 'luxury-watches',
    shape: 'round',
    rating: 4.8,
    reviews: 44,
    brand: 'Maison Lumière',
    size: 'small',
    stock: 11,
    colors: ['green', 'gold'],
    image: 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1549972574-8e3e1ed6a347?w=800&auto=format&fit=crop'
    ],
    description: 'Eye-catching engine-turned emerald green guilloché dial set within an 18K gold-tone bezel and slender 34 mm case. Comes with a quick-release green satin strap and matching gold bracelet.'
  },
  {
    id: 'lux_16',
    name: 'Aviator Flyback Titanium',
    price: 64999,
    category: 'unisex',
    type: 'luxury-watches',
    shape: 'round',
    rating: 4.9,
    reviews: 52,
    brand: 'Helvetia',
    size: 'large',
    stock: 6,
    colors: ['gunmetal', 'brown'],
    image: 'https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop'
    ],
    description: 'Grade-5 titanium pilot watch with instant flyback chronograph pusher, anti-magnetic soft-iron inner cage, oversized fluted crown, high-legibility matte dial, and riveted Horween leather strap.'
  },
  {
    id: 'lux_17',
    name: 'Lumière Open-Heart Rose',
    price: 41999,
    category: 'women',
    type: 'luxury-watches',
    shape: 'oval',
    rating: 4.8,
    reviews: 37,
    brand: 'Maison Lumière',
    size: 'small',
    stock: 10,
    colors: ['rose-gold', 'brown'],
    image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop'
    ],
    description: 'Delicate open-heart dial window displaying the rhythmic heartbeat of a 21-jewel automatic caliber. Framed in warm rose gold with box-domed sapphire crystal and soft blush leather strap.'
  },

  // ===================== ANALOG WATCHES (17) =====================
  {
    id: 'ana_1',
    name: 'Kensington Classic Leather',
    price: 4999,
    category: 'men',
    type: 'analog-watches',
    shape: 'round',
    rating: 4.7,
    reviews: 142,
    brand: 'Kensington',
    size: 'medium',
    stock: 28,
    colors: ['brown', 'white'],
    image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=800&auto=format&fit=crop'
    ],
    description: 'Everyday sophistication powered by a reliable Japanese Miyota quartz movement. Features a crisp ivory 40 mm dial, date window at 3 o’clock, hardened mineral crystal, and supple saddle-brown genuine leather strap.'
  },
  {
    id: 'ana_2',
    name: 'Nordic Minimalist Charcoal',
    price: 3899,
    category: 'unisex',
    type: 'analog-watches',
    shape: 'round',
    rating: 4.6,
    reviews: 98,
    brand: 'Nordic Dial',
    size: 'medium',
    stock: 35,
    colors: ['black', 'gunmetal'],
    image: 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop'
    ],
    description: 'Ultra-thin 7 mm Scandinavian-inspired analog wristwatch with matte charcoal dial, brushed gunmetal case, minimalist stick markers, and 3 ATM splash resistance. Lightweight enough for all-day office and casual wear.'
  },
  {
    id: 'ana_3',
    name: 'Executive Roman Steel',
    price: 6499,
    category: 'men',
    type: 'analog-watches',
    shape: 'rectangle',
    rating: 4.8,
    reviews: 76,
    brand: 'Tempo',
    size: 'medium',
    stock: 22,
    colors: ['silver', 'navy'],
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&auto=format&fit=crop'
    ],
    description: 'Tailored rectangular tank case inspired by mid-century classics. Showcases bold Roman numerals, faceted steel hands, sapphire-coated mineral lens, and a comfortable stainless steel bracelet.'
  },
  {
    id: 'ana_4',
    name: 'Milano Rose Mesh Analog',
    price: 4499,
    category: 'women',
    type: 'analog-watches',
    shape: 'round',
    rating: 4.7,
    reviews: 112,
    brand: 'Nordic Dial',
    size: 'small',
    stock: 30,
    colors: ['rose-gold', 'white'],
    image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800&auto=format&fit=crop'
    ],
    description: 'Delicate 34 mm analog watch paired with a breathable rose-gold Milanese mesh strap and micro-adjustable clasp. Clean pearl-white dial with slim luminous hands and 3 ATM water protection.'
  },
  {
    id: 'ana_5',
    name: 'Voyager Field Chrono',
    price: 7999,
    category: 'men',
    type: 'analog-watches',
    shape: 'round',
    rating: 4.8,
    reviews: 89,
    brand: 'Tempo',
    size: 'large',
    stock: 19,
    colors: ['black', 'brown'],
    image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1518131672697-613becd4fab5?w=800&auto=format&fit=crop'
    ],
    description: 'Rugged field-style analog chronograph with 60-minute stopwatch sub-dials, high-contrast Arabic numerals, luminous pips, 10 ATM water resistance, and a weather-treated waxed leather strap.'
  },
  {
    id: 'ana_6',
    name: 'Verona Square Vintage',
    price: 5299,
    category: 'women',
    type: 'analog-watches',
    shape: 'square',
    rating: 4.6,
    reviews: 64,
    brand: 'Kensington',
    size: 'small',
    stock: 21,
    colors: ['gold', 'black'],
    image: 'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop'
    ],
    description: 'Vintage-modern 30 mm square gold-tone case featuring a satin champagne dial, petite crown, Japanese quartz accuracy, and a slim black calf-leather strap designed to pair effortlessly with ethnic or formal outfits.'
  },
  {
    id: 'ana_7',
    name: 'Sterling Sunray Unisex',
    price: 4199,
    category: 'unisex',
    type: 'analog-watches',
    shape: 'round',
    rating: 4.5,
    reviews: 77,
    brand: 'ChronoStyle',
    size: 'medium',
    stock: 26,
    colors: ['silver', 'navy'],
    image: 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1518131672697-613becd4fab5?w=800&auto=format&fit=crop'
    ],
    description: 'Balanced 38 mm sunray blue dial housed in polished stainless steel with domed mineral glass, quick-release interchangeable straps, and 5 ATM daily water resistance.'
  },
  {
    id: 'ana_8',
    name: 'Heritage Day-Date Classic',
    price: 8999,
    category: 'men',
    type: 'analog-watches',
    shape: 'cushion',
    rating: 4.8,
    reviews: 105,
    brand: 'Kensington',
    size: 'medium',
    stock: 16,
    colors: ['silver', 'brown'],
    image: 'https://images.unsplash.com/photo-1518131672697-613becd4fab5?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1518131672697-613becd4fab5?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop'
    ],
    description: 'Cushion-case classic analog featuring full day-and-date complication, textured radial dial, fluted bezel detailing, 5 ATM water resistance, and 3-year battery life on Japanese quartz.'
  },
  {
    id: 'ana_9',
    name: 'Aviator Vintage Chrono',
    price: 9499,
    category: 'men',
    type: 'analog-watches',
    shape: 'round',
    rating: 4.7,
    reviews: 83,
    brand: 'Tempo',
    size: 'large',
    stock: 18,
    colors: ['black', 'brown'],
    image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&auto=format&fit=crop'
    ],
    description: 'Cockpit-inspired 42 mm pilot analog chronograph with cream telemeter scale, recessed sub-dials, thick luminous sword hands, and vegetable-tanned chestnut leather strap.'
  },
  {
    id: 'ana_10',
    name: 'Coastal Linen Dial',
    price: 3699,
    category: 'unisex',
    type: 'analog-watches',
    shape: 'round',
    rating: 4.6,
    reviews: 61,
    brand: 'Nordic Dial',
    size: 'medium',
    stock: 33,
    colors: ['white', 'navy'],
    image: 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop'
    ],
    description: 'Breezy woven-linen textured dial housed in brushed silver steel with crisp navy indices and a soft woven NATO canvas strap built for weekend travel and summer attire.'
  },
  {
    id: 'ana_11',
    name: 'Bauhaus Slim Silver',
    price: 4799,
    category: 'unisex',
    type: 'analog-watches',
    shape: 'round',
    rating: 4.7,
    reviews: 72,
    brand: 'Nordic Dial',
    size: 'medium',
    stock: 24,
    colors: ['silver', 'black'],
    image: 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop'
    ],
    description: 'Architectural Bauhaus typography, slender curved crystal, micro-bezel framing, and ultra-accurate sweeping-tick quartz movement paired with a matte black Italian leather band.'
  },
  {
    id: 'ana_12',
    name: 'Vintage Cushion Bronze',
    price: 10999,
    category: 'men',
    type: 'analog-watches',
    shape: 'cushion',
    rating: 4.9,
    reviews: 49,
    brand: 'Kensington',
    size: 'large',
    stock: 13,
    colors: ['brown', 'green'],
    image: 'https://images.unsplash.com/photo-1518131672697-613becd4fab5?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1518131672697-613becd4fab5?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&auto=format&fit=crop'
    ],
    description: 'Aged marine-bronze tone cushion case that develops subtle character over time, paired with a deep olive dial, cathedral hands, 10 ATM rating, and distressed pull-up leather strap.'
  },
  {
    id: 'ana_13',
    name: 'Rose Petal Bangle Analog',
    price: 5599,
    category: 'women',
    type: 'analog-watches',
    shape: 'oval',
    rating: 4.8,
    reviews: 91,
    brand: 'Maison Lumière',
    size: 'small',
    stock: 27,
    colors: ['rose-gold', 'white'],
    image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1549972574-8e3e1ed6a347?w=800&auto=format&fit=crop'
    ],
    description: 'Jewelry-inspired sculpted bangle bracelet watch featuring a petite oval pearl dial, faceted crystal edge, easy-snap clasp, and reliable Seiko quartz engine for effortless evening styling.'
  },
  {
    id: 'ana_14',
    name: 'Espresso Sunburst Dress',
    price: 5999,
    category: 'men',
    type: 'analog-watches',
    shape: 'round',
    rating: 4.7,
    reviews: 65,
    brand: 'ChronoStyle',
    size: 'medium',
    stock: 20,
    colors: ['brown', 'gold'],
    image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800&auto=format&fit=crop'
    ],
    description: 'Rich espresso-brown radial dial accented with warm champagne gold numerals, sleek dauphine hands, quick-set date window, and a matching padded leather strap.'
  },
  {
    id: 'ana_15',
    name: 'Alpine Luminescence Field',
    price: 6899,
    category: 'unisex',
    type: 'analog-watches',
    shape: 'round',
    rating: 4.7,
    reviews: 57,
    brand: 'Tempo',
    size: 'medium',
    stock: 23,
    colors: ['olive', 'black'],
    image: 'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop'
    ],
    description: 'Adventure-ready 39 mm analog watch featuring full-lume dial numerals for nighttime readability, bead-blasted anti-glare steel case, screw-down case back, and 10 ATM water resistance.'
  },
  {
    id: 'ana_16',
    name: 'Retro Racing Tachymeter',
    price: 11999,
    category: 'men',
    type: 'analog-watches',
    shape: 'octagonal',
    rating: 4.8,
    reviews: 43,
    brand: 'ChronoStyle',
    size: 'large',
    stock: 14,
    colors: ['black', 'silver'],
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800&auto=format&fit=crop'
    ],
    description: 'Motorsport-inspired analog panda-dial chronograph with bold crimson stopwatch hand, perforated rally leather strap, octagonal brushed bezel, and sapphire-coated crystal.'
  },
  {
    id: 'ana_17',
    name: 'Classic Gold Tank Analog',
    price: 4999,
    category: 'women',
    type: 'analog-watches',
    shape: 'rectangle',
    rating: 4.7,
    reviews: 88,
    brand: 'Kensington',
    size: 'small',
    stock: 25,
    colors: ['gold', 'white'],
    image: 'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop'
    ],
    description: 'Timeless gold-plated rectangular tank silhouette with sharp Roman numerals, minute railroad track, cobalt cabochon crown, and a polished link bracelet suitable for daily elegance.'
  },

  // ===================== DIGITAL WATCHES (16) =====================
  {
    id: 'dig_1',
    name: 'Pulse Pro Digital Chrono',
    price: 2999,
    category: 'men',
    type: 'digital-watches',
    shape: 'square',
    rating: 4.7,
    reviews: 164,
    brand: 'PulseX',
    size: 'large',
    stock: 40,
    colors: ['black', 'gunmetal'],
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop'
    ],
    description: 'High-contrast digital chronograph engineered for athletes and commuters. Includes 1/100s stopwatch, countdown timer, dual time zones, 5 daily alarms, auto LED backlight, and 5 ATM water resistance.'
  },
  {
    id: 'dig_2',
    name: 'Apex Tactical Sport LED',
    price: 3799,
    category: 'men',
    type: 'digital-watches',
    shape: 'octagonal',
    rating: 4.8,
    reviews: 129,
    brand: 'ApexGear',
    size: 'large',
    stock: 32,
    colors: ['black', 'olive'],
    image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&auto=format&fit=crop'
    ],
    description: 'Shock-absorbing armored resin case built to handle drops, sweat, and rain. Features ultra-bright night display, world time across 31 zones, hourly chime, 10 ATM swim-proof seal, and breathable silicone band.'
  },
  {
    id: 'dig_3',
    name: 'Retro Steel Digital Classic',
    price: 2299,
    category: 'unisex',
    type: 'digital-watches',
    shape: 'rectangle',
    rating: 4.8,
    reviews: 210,
    brand: 'MetroBit',
    size: 'small',
    stock: 45,
    colors: ['silver', 'gold'],
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=800&auto=format&fit=crop'
    ],
    description: 'Iconic 1980s-inspired brushed stainless steel digital watch with retro crisp LCD digits, amber illuminator, stopwatch, daily alarm, auto calendar, and tool-free adjustable sliding clasp.'
  },
  {
    id: 'dig_4',
    name: 'Orbit Solar Tough Digital',
    price: 4599,
    category: 'unisex',
    type: 'digital-watches',
    shape: 'cushion',
    rating: 4.7,
    reviews: 88,
    brand: 'ChronoTech',
    size: 'medium',
    stock: 25,
    colors: ['black', 'navy'],
    image: 'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop'
    ],
    description: 'Eco-friendly solar-charged digital timepiece offering up to 8 months of power on a full charge. Packed with power-save mode, battery indicator, world clock, EL backlight, and 10 ATM durability.'
  },
  {
    id: 'dig_5',
    name: 'Vector Active Digital Fit',
    price: 3299,
    category: 'women',
    type: 'digital-watches',
    shape: 'square',
    rating: 4.6,
    reviews: 94,
    brand: 'PulseX',
    size: 'small',
    stock: 34,
    colors: ['rose-gold', 'black'],
    image: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop'
    ],
    description: 'Sleek lightweight digital watch tailored for slimmer wrists. Features crisp edge-to-edge display, step counter, lap timer, silent vibration alarms, and skin-friendly soft fluoroelastomer strap.'
  },
  {
    id: 'dig_6',
    name: 'Junior Explorer Digital',
    price: 1499,
    category: 'kids',
    type: 'digital-watches',
    shape: 'round',
    rating: 4.7,
    reviews: 121,
    brand: 'MetroBit',
    size: 'small',
    stock: 50,
    colors: ['blue', 'black'],
    image: 'https://images.unsplash.com/photo-1526045431048-f857369baa09?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1526045431048-f857369baa09?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop'
    ],
    description: 'Fun, tough, and easy-to-read digital watch crafted for kids. Features 7-color LED backlight, shock-resistant rubber bumper, 5 ATM splash & swim protection, stopwatch, and gentle school-day alarm.'
  },
  {
    id: 'dig_7',
    name: 'Stealth Dual-Time Digital',
    price: 3499,
    category: 'men',
    type: 'digital-watches',
    shape: 'rectangle',
    rating: 4.6,
    reviews: 67,
    brand: 'ChronoTech',
    size: 'medium',
    stock: 29,
    colors: ['black', 'silver'],
    image: 'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop'
    ],
    description: 'Negative-display stealth digital watch with sharp inverted numerals, stainless steel bezel accent, dual time tracking, countdown timer, and 5 ATM water resistance for everyday urban utility.'
  },
  {
    id: 'dig_8',
    name: 'Spark Kidz Water-Safe Digital',
    price: 1699,
    category: 'kids',
    type: 'digital-watches',
    shape: 'square',
    rating: 4.8,
    reviews: 82,
    brand: 'ApexGear',
    size: 'small',
    stock: 44,
    colors: ['navy', 'rose-gold'],
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1526045431048-f857369baa09?w=800&auto=format&fit=crop'
    ],
    description: 'Scratch-resistant acrylic face, extra-soft hypoallergenic silicone strap, and large easy-press buttons built for active kids. Includes date/day readout, stopwatch, night glow button, and 5 ATM waterproofing.'
  },
  {
    id: 'dig_9',
    name: 'Titan Armor Shock Digital',
    price: 5499,
    category: 'men',
    type: 'digital-watches',
    shape: 'octagonal',
    rating: 4.9,
    reviews: 108,
    brand: 'ApexGear',
    size: 'large',
    stock: 22,
    colors: ['gunmetal', 'black'],
    image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop'
    ],
    description: 'Heavy-duty carbon-reinforced octagonal core wrapped in brushed titanium-tone bumper guards. Offers 20 ATM depth seal, mud-resistant gaskets, auto-rotate LED illumination, and 5-year battery life.'
  },
  {
    id: 'dig_10',
    name: 'Marathon Split-Lap Runner',
    price: 2799,
    category: 'unisex',
    type: 'digital-watches',
    shape: 'round',
    rating: 4.7,
    reviews: 97,
    brand: 'PulseX',
    size: 'medium',
    stock: 38,
    colors: ['black', 'blue'],
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&auto=format&fit=crop'
    ],
    description: 'Featherweight endurance runner watch with 60-lap split memory, pace pacer beep, interval timer, oversized sunlight-readable numerals, and sweat-channel perforated strap.'
  },
  {
    id: 'dig_11',
    name: 'Neon Street Vintage Digital',
    price: 1999,
    category: 'unisex',
    type: 'digital-watches',
    shape: 'rectangle',
    rating: 4.6,
    reviews: 145,
    brand: 'MetroBit',
    size: 'small',
    stock: 48,
    colors: ['black', 'silver'],
    image: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop'
    ],
    description: 'Throwback streetwear digital timepiece with electric cyan EL backlight, slim resin profile, crisp 12/24-hour LCD display, alarm, stopwatch, and splash-resistant everyday build.'
  },
  {
    id: 'dig_12',
    name: 'Horizon Tide & Moon Digital',
    price: 4999,
    category: 'men',
    type: 'digital-watches',
    shape: 'cushion',
    rating: 4.8,
    reviews: 63,
    brand: 'ChronoTech',
    size: 'large',
    stock: 19,
    colors: ['navy', 'silver'],
    image: 'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop'
    ],
    description: 'Coastal surf & outdoor companion displaying real-time tide graph, lunar phase, sunrise/sunset times, multi-zone world clock, and 10 ATM saltwater-tested corrosion-proof casing.'
  },
  {
    id: 'dig_13',
    name: 'ChronoMesh Rose Digital',
    price: 2899,
    category: 'women',
    type: 'digital-watches',
    shape: 'square',
    rating: 4.7,
    reviews: 116,
    brand: 'MetroBit',
    size: 'small',
    stock: 31,
    colors: ['rose-gold', 'gold'],
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=800&auto=format&fit=crop'
    ],
    description: 'Chic rose-gold metallic digital watch blending retro charm with a fine Milanese mesh bracelet. Offers warm LED glow, daily alarm, countdown timer, and featherlight everyday comfort.'
  },
  {
    id: 'dig_14',
    name: 'Arctic High-Contrast Sport',
    price: 3999,
    category: 'unisex',
    type: 'digital-watches',
    shape: 'octagonal',
    rating: 4.7,
    reviews: 74,
    brand: 'ApexGear',
    size: 'medium',
    stock: 27,
    colors: ['white', 'silver'],
    image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop'
    ],
    description: 'Cold-resistant low-temp LCD engineered to perform down to -20°C. Crisp glacier-white case, frost-proof silicone band, dual-time tracking, 10 ATM rating, and ultra-bright backlight.'
  },
  {
    id: 'dig_15',
    name: 'Urban Matte Calculator Digital',
    price: 2499,
    category: 'unisex',
    type: 'digital-watches',
    shape: 'rectangle',
    rating: 4.5,
    reviews: 132,
    brand: 'ChronoTech',
    size: 'medium',
    stock: 36,
    colors: ['black', 'gunmetal'],
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&auto=format&fit=crop'
    ],
    description: 'Cult-classic matte black gadget watch equipped with an 8-digit wrist keypad calculator, dual time zones, 1/100s stopwatch, mute mode, and long-life 5-year battery.'
  },
  {
    id: 'dig_16',
    name: 'Cadet Glow Kids Digital',
    price: 1299,
    category: 'kids',
    type: 'digital-watches',
    shape: 'round',
    rating: 4.8,
    reviews: 158,
    brand: 'MetroBit',
    size: 'small',
    stock: 55,
    colors: ['blue', 'green'],
    image: 'https://images.unsplash.com/photo-1526045431048-f857369baa09?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1526045431048-f857369baa09?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=800&auto=format&fit=crop'
    ],
    description: 'Ultra-durable starter digital watch for young explorers with big bold digits, rainbow night-glow button, soft buckle strap that stays secure during play, stopwatch, and 5 ATM rain & splash protection.'
  }
];

export const DEFAULT_HOME_CATEGORIES: HomeCategory[] = [
  { id: 'luxury_men', title: "Men's Luxury Watches", image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&auto=format&fit=crop', link: '/shop?type=luxury-watches&gender=men', active: true },
  { id: 'luxury_women', title: "Women's Luxury Watches", image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop', link: '/shop?type=luxury-watches&gender=women', active: true },
  { id: 'luxury_unisex', title: "Luxury Classics", image: 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800&auto=format&fit=crop', link: '/shop?type=luxury-watches', active: true },
  { id: 'analog_men', title: "Men's Analog Watches", image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&auto=format&fit=crop', link: '/shop?type=analog-watches&gender=men', active: true },
  { id: 'analog_women', title: "Women's Analog Watches", image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop', link: '/shop?type=analog-watches&gender=women', active: true },
  { id: 'analog_all', title: "All Analog Watches", image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop', link: '/shop?type=analog-watches', active: true },
  { id: 'digital_men', title: "Men's Digital Watches", image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop', link: '/shop?type=digital-watches&gender=men', active: true },
  { id: 'digital_kids', title: "Kids' Digital Watches", image: 'https://images.unsplash.com/photo-1526045431048-f857369baa09?w=800&auto=format&fit=crop', link: '/shop?type=digital-watches&gender=kids', active: true },
  { id: 'digital_all', title: "Digital Sport Series", image: 'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&auto=format&fit=crop', link: '/shop?type=digital-watches', active: true },
];

export const generateProducts = (count: number = DEFAULT_WATCH_PRODUCTS.length): Product[] => {
  if (count <= DEFAULT_WATCH_PRODUCTS.length) {
    return DEFAULT_WATCH_PRODUCTS.slice(0, count);
  }

  const extra: Product[] = [];
  for (let i = DEFAULT_WATCH_PRODUCTS.length; i < count; i++) {
    const base = DEFAULT_WATCH_PRODUCTS[i % DEFAULT_WATCH_PRODUCTS.length];
    const edition = Math.floor(i / DEFAULT_WATCH_PRODUCTS.length) + 1;
    extra.push({
      ...base,
      id: `${base.id}_ed${edition}`,
      name: `${base.name} Ed. ${edition}`,
      price: base.price + edition * 250,
    });
  }
  return [...DEFAULT_WATCH_PRODUCTS, ...extra];
};
