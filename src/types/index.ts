export interface Room {
  id: string;
  name: string;
  icon: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface ItemPhoto {
  id: string;
  itemId: string;
  blob: Blob;
  thumbnail: Blob;
  createdAt: string;
}

export interface Item {
  id: string;
  name: string;
  description: string;
  roomId: string;
  category: string;
  tags: string[];
  purchaseDate: string;
  estimatedValue: number | null;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | '';
  notes: string;
  photoIds: string[];
  createdAt: string;
  updatedAt: string;
}

export const CATEGORIES = [
  'Electronics',
  'Furniture',
  'Appliances',
  'Clothing',
  'Books & Media',
  'Kitchen',
  'Decor',
  'Tools',
  'Sports & Outdoor',
  'Toys & Games',
  'Musical Instruments',
  'Jewelry & Watches',
  'Collectibles',
  'Office Supplies',
  'Other',
] as const;

export const CONDITIONS = [
  { value: 'excellent', label: 'Excellent', color: '#4a9d5b' },
  { value: 'good', label: 'Good', color: '#7ab648' },
  { value: 'fair', label: 'Fair', color: '#d4a843' },
  { value: 'poor', label: 'Poor', color: '#c4533a' },
] as const;

export const DEFAULT_ROOMS: Omit<Room, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { name: 'Living Room', icon: '🛋️', color: '#8B7355' },
  { name: 'Kitchen', icon: '🍳', color: '#C4763A' },
  { name: 'Bedroom', icon: '🛏️', color: '#6B7B8D' },
  { name: 'Bathroom', icon: '🚿', color: '#5B8A8A' },
  { name: 'Dining Room', icon: '🍽️', color: '#7A6B5D' },
  { name: 'Den', icon: '📺', color: '#5D6B7A' },
  { name: 'Undecided', icon: '📦', color: '#A89F95' },
];
