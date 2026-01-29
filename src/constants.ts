import { Product, LensOption, VisionType } from './types/index.js';

// ... (existing helper data)

export const VISION_TYPES: VisionType[] = [
  {
    id: 'zero_power',
    name: 'Zero Power',
    description: 'For style or protection. No prescription needed.',
    packages: [
      {
        id: 'zero_basic',
        name: 'Anti-Glare Basic',
        price: 500,
        description: 'Standard anti-glare lenses.',
        features: ['Anti-Glare Coating', 'Scratch Resistant', 'UV Protection'],
      },
      {
        id: 'zero_blue',
        name: 'Blu-Cut Computer',
        price: 800,
        description: 'Blocks harmful blue light from digital screens.',
        features: ['Blue Light Filter', 'Anti-Glare', 'UV 400 Protection', 'Dust Repellent'],
        isBestSeller: true
      }
    ]
  },
  {
    id: 'single_vision',
    name: 'Single Vision',
    description: 'For distance OR near vision (Myopia/Hyperopia).',
    packages: [
      {
        id: 'single_basic',
        name: 'Clear Standard',
        price: 700,
        description: 'Basic prescription lenses.',
        features: ['Scratch Resistant', 'Standard Index 1.56']
      },
      {
        id: 'single_anti_glare',
        name: 'Premium Anti-Glare',
        price: 1200,
        description: 'Reduces reflections for clearer vision.',
        features: ['Anti-Glare Coating', 'Smudge Resistant', 'UV Protection', '1 Year Warranty'],
        isBestSeller: true
      },
      {
        id: 'single_blue',
        name: 'Blu-Cut Digital',
        price: 1500,
        description: 'Essential for computer & phone users.',
        features: ['Blue Light Block', 'Anti-Glare', 'UV 400', 'Water Repellent']
      },
      {
        id: 'single_photo',
        name: 'Photochromic',
        price: 2000,
        description: 'Light-adaptive: Dark outside, clear inside.',
        features: ['Auto-Tint', 'Anti-Glare', 'UV 400']
      }
    ]
  },
  {
    id: 'bifocal',
    name: 'Bifocal / Progressive',
    description: 'For both distance AND reading.',
    packages: [
      {
        id: 'prog_basic',
        name: 'Standard Bifocal',
        price: 2000,
        description: 'Traditional lined bifocals.',
        features: ['Distance & Near', 'Scratch Resistant']
      },
      {
        id: 'prog_premium',
        name: 'Premium Progressive',
        price: 3500,
        description: 'No visible line. Smooth transition.',
        features: ['Wide Corridor', 'Anti-Glare', 'Digital Surfacing', 'Thin Lenses'],
        isBestSeller: true
      }
    ]
  },
  {
    id: 'frame_only',
    name: 'Frame Only',
    description: 'Buy just the frame. No lenses included.',
    packages: [
      {
        id: 'frame_only_pkg',
        name: 'Frame Only',
        price: 0,
        description: 'Demo lenses only.',
        features: ['Original Demo Lenses']
      }
    ]
  }
];

// Legacy Support (Mapping new structure to old flat list for backward compatibility if needed)
export const LENS_OPTIONS: LensOption[] = [
  { id: 'frame_only', name: 'Frame Only', price: 0, description: 'No power. Just style.' },
  { id: 'single_vision', name: 'Single Vision (Power)', price: 500, description: 'For distance or reading. Standard Index 1.56.' },
  { id: 'blue_light', name: 'Blue Light Cut', price: 800, description: 'Protects eyes from digital screens. Anti-glare.' },
  { id: 'photochromic', name: 'Photochromic (Anti-Glare)', price: 1200, description: 'Darkens in sunlight. Turns clear indoors.' },
  { id: 'progressive', name: 'Progressive (Bifocal)', price: 2000, description: 'Seamless far & near vision. No visible line.' },
];

export const MOCK_USER = {
  id: 'u123',
  name: 'Rahul Sharma',
  email: 'rahul@example.com',
  role: 'user'
};

export const generateProducts = (count: number): Product[] => {
  const shapes = ['round', 'square', 'aviator', 'cat-eye', 'rectangle', 'oval'] as const;
  const colors = ['black', 'gold', 'silver', 'gunmetal', 'blue', 'brown'];

  return Array.from({ length: count }, (_, i) => {
    const isGlasses = i % 2 === 0;
    return {
      id: `gen_${i + 1}`,
      name: `${isGlasses ? 'Classic' : 'Sun'} Frame ${i + 1}`,
      price: 999 + (i * 50),
      category: i % 3 === 0 ? 'men' : i % 3 === 1 ? 'women' : 'unisex',
      type: isGlasses ? 'eyeglasses' : 'sunglasses',
      shape: shapes[i % shapes.length],
      rating: 4.0 + (i % 10) / 10,
      image: isGlasses
        ? 'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?w=600&auto=format&fit=crop'
        : 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop',
      description: 'High quality frame with premium material.',
      colors: [colors[i % colors.length]],
      stock: 50
    };
  });
};
