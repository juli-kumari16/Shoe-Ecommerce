import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = __dirname;

// Helper to safely read JSON
function readJSON(filename, defaultData = []) {
  const filePath = path.join(DATA_DIR, filename);
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), 'utf-8');
      return defaultData;
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content || '[]');
  } catch (err) {
    console.error(`Error reading ${filename}:`, err);
    return defaultData;
  }
}

// Helper to safely write JSON
function writeJSON(filename, data) {
  const filePath = path.join(DATA_DIR, filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Error writing ${filename}:`, err);
  }
}

// Initial Seed Data (Only Administrator)
const initialUsers = [
  {
    id: 1,
    name: 'SoleVibe Admin',
    phone: '9999999999',
    email: 'admin@solevibe.com',
    password: 'admin123',
    role: 'admin',
    createdAt: new Date().toISOString()
  }
];

const initialCategories = [
  {
    id: 'running',
    name: 'Running Shoes',
    tagline: 'High Speed & Cushioning',
    itemCount: '56 Models',
    badge: 'Popular',
    badgeIcon: '🔥',
    badgeBg: '#dc2626',
    iconType: 'runner',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85',
    color: '#dc2626'
  },
  {
    id: 'sneakers',
    name: 'Streetwear & Sneakers',
    tagline: 'Urban Style & Everyday Drips',
    itemCount: '74 Models',
    badge: 'Hot',
    badgeIcon: '★',
    badgeBg: '#7c3aed',
    iconType: 'sneaker',
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=700&q=85',
    color: '#7c3aed'
  },
  {
    id: 'sports',
    name: 'Basketball & Sports',
    tagline: 'Ankle Support & Court Grip',
    itemCount: '32 Models',
    badge: 'Pro',
    badgeIcon: '👑',
    badgeBg: '#ea580c',
    iconType: 'basketball',
    image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=700&q=85',
    color: '#ea580c'
  },
  {
    id: 'gym',
    name: 'Gym & Training',
    tagline: 'Stability for Lifts & HIIT',
    itemCount: '38 Models',
    badge: 'Power',
    badgeIcon: '⚡',
    badgeBg: '#0891b2',
    iconType: 'dumbbell',
    image: 'https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?auto=format&fit=crop&w=700&q=85',
    color: '#0891b2'
  },
  {
    id: 'casual',
    name: 'Casual Walkers',
    tagline: 'All-Day Cloud Comfort',
    itemCount: '56 Models',
    badge: 'Trending',
    badgeIcon: '📈',
    badgeBg: '#16a34a',
    iconType: 'casual',
    image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=700&q=85',
    color: '#16a34a'
  },
  {
    id: 'slides',
    name: 'Slides & Comfort',
    tagline: 'Post-Workout Relax & Pool',
    itemCount: '28 Models',
    badge: 'Relax',
    badgeIcon: '🍃',
    badgeBg: '#0d9488',
    iconType: 'slide',
    image: 'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=700&q=85',
    color: '#0d9488'
  },
  {
    id: 'formal',
    name: 'Formal & Loafers',
    tagline: 'Premium Leather & Elegance',
    itemCount: '25 Models',
    badge: 'Classic',
    badgeIcon: '💎',
    badgeBg: '#4f46e5',
    iconType: 'briefcase',
    image: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=700&q=85',
    color: '#4f46e5'
  },
  {
    id: 'boots',
    name: 'Outdoor & Boots',
    tagline: 'Tough Grip for Any Terrain',
    itemCount: '19 Models',
    badge: 'Rugged',
    badgeIcon: '🏔️',
    badgeBg: '#b45309',
    iconType: 'boot',
    image: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=700&q=85',
    color: '#b45309'
  }
];

const initialProducts = [
  {
    id: 'p4',
    name: 'Air Jordan Retro High OG',
    brand: 'Jordan',
    category: 'sports',
    price: 16999,
    originalPrice: 22999,
    discount: '26% OFF',
    rating: 5.0,
    reviews: 440,
    tag: 'EXCLUSIVE',
    badgeColor: '#dc2626',
    inStock: true,
    sizes: [8, 9, 10, 11, 12],
    image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
    description: 'A timeless court classic with high-grade full-grain leather, padded ankle collars, and iconic Wings branding.'
  },
  {
    id: 'p5',
    name: 'Adidas Originals Superstar',
    brand: 'Adidas',
    category: 'casual',
    price: 5999,
    originalPrice: 7999,
    discount: '25% OFF',
    rating: 4.6,
    reviews: 290,
    tag: 'CLASSIC',
    badgeColor: '#10b981',
    inStock: true,
    sizes: [7, 8, 9, 10],
    image: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?auto=format&fit=crop&w=800&q=80',
    description: 'Iconic shell-toe design with serrated 3-Stripes and smooth synthetic leather upper for versatile everyday wear.'
  },
  {
    id: 'p6',
    name: 'Vans Old Skool Classic',
    brand: 'Vans',
    category: 'casual',
    price: 4499,
    originalPrice: 5999,
    discount: '25% OFF',
    rating: 4.7,
    reviews: 388,
    tag: 'TRENDING',
    badgeColor: '#0ea5e9',
    inStock: true,
    sizes: [6, 7, 8, 9, 10],
    image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80',
    description: 'The legendary low-top skate shoe with durable canvas uppers, reinforced toe caps, and signature waffle rubber outsoles.'
  },
  {
    id: 'p7',
    name: 'New Balance 574 Legacy',
    brand: 'New Balance',
    category: 'sneakers',
    price: 7999,
    originalPrice: 10999,
    discount: '27% OFF',
    rating: 4.8,
    reviews: 326,
    tag: 'RETRO FLEX',
    badgeColor: '#d97706',
    inStock: true,
    sizes: [7, 8, 9, 10],
    image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=80',
    description: 'ENCAP midsole technology pairs lightweight foam with a durable polyurethane rim for all-day dependable support.'
  },
  {
    id: 'p3',
    name: "Nike Air Force 1 '07 Low",
    brand: 'Nike',
    category: 'sneakers',
    price: 7499,
    originalPrice: 9999,
    discount: '25% OFF',
    rating: 4.7,
    reviews: 512,
    tag: 'NEW ARRIVAL',
    badgeColor: '#8b5cf6',
    inStock: true,
    sizes: [6, 7, 8, 9, 10],
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
    description: 'The radiance lives on with crisp leather overlays, heritage stitched style, and legendary Air-Sole cushioning.'
  },
  {
    id: 'p1',
    name: 'Nike Air Max 270 React',
    brand: 'Nike',
    category: 'sneakers',
    price: 8999,
    originalPrice: 13999,
    discount: '36% OFF',
    rating: 4.8,
    reviews: 320,
    tag: 'BESTSELLER',
    badgeColor: '#ef4444',
    inStock: true,
    sizes: [7, 8, 9, 10, 11],
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    description: 'The Nike Air Max 270 delivers unmatched, all-day comfort with a huge Max Air unit in the heel and soft foam midsole.'
  },
  {
    id: 'p2',
    name: 'Nike ZoomX Vaporfly 3',
    brand: 'Nike',
    category: 'running',
    price: 14999,
    originalPrice: 20999,
    discount: '28% OFF',
    rating: 4.9,
    reviews: 184,
    tag: 'TOP RATED',
    badgeColor: '#f59e0b',
    inStock: true,
    sizes: [7, 8, 9, 10],
    image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80',
    description: 'Engineered for marathon speed and personal bests, featuring responsive ZoomX foam and a carbon-fiber flyplate.'
  }
];

const initialOrders = [];

export const db = {
  getUsers: () => readJSON('users.json', initialUsers),
  saveUsers: (users) => writeJSON('users.json', users),

  getCategories: () => readJSON('categories.json', initialCategories),
  saveCategories: (cats) => writeJSON('categories.json', cats),

  getProducts: () => readJSON('products.json', initialProducts),
  saveProducts: (prods) => writeJSON('products.json', prods),

  getOrders: () => readJSON('orders.json', initialOrders),
  saveOrders: (orders) => writeJSON('orders.json', orders),

  getChats: () => readJSON('chats.json', []),
  saveChats: (chats) => writeJSON('chats.json', chats)
};
