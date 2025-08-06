import { Product } from '@/types';

export const products: Product[] = [
  {
    id: '1',
    name: 'La Masia Home Jersey',
    description: 'The official La Masia home jersey for the current season. Made with breathable fabric for comfort during play or casual wear.',
    price: 89.99,
    images: [
      'https://placehold.co/600x400/navy/white?text=Jersey+Front',
      'https://placehold.co/600x400/navy/white?text=Jersey+Back',
      'https://placehold.co/600x400/navy/white?text=Jersey+Detail'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    category: 'jersey',
    inStock: true,
    sizesStock: {
      'S': 10,
      'M': 15,
      'L': 20,
      'XL': 10,
      'XXL': 5
    }
  },
  {
    id: '2',
    name: 'La Masia Away Jersey',
    description: 'The official La Masia away jersey for the current season. Lightweight and stylish design for away games.',
    price: 89.99,
    images: [
      'https://placehold.co/600x400/maroon/white?text=Away+Jersey+Front',
      'https://placehold.co/600x400/maroon/white?text=Away+Jersey+Back'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'jersey',
    inStock: true,
    sizesStock: {
      'S': 8,
      'M': 12,
      'L': 15,
      'XL': 8
    }
  },
  {
    id: '3',
    name: 'Training Jersey',
    description: 'Comfortable training jersey perfect for practice sessions. Quick-dry fabric with team logo.',
    price: 49.99,
    images: [
      'https://placehold.co/600x400/navy/white?text=Training+Jersey'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'jersey',
    inStock: true,
    sizesStock: {
      'S': 20,
      'M': 25,
      'L': 20,
      'XL': 15
    }
  },
  {
    id: '4',
    name: 'Special Edition Jersey',
    description: 'Limited edition La Masia jersey with special design. Collector\'s item with premium quality fabric.',
    price: 119.99,
    images: [
      'https://placehold.co/600x400/253690/white?text=Special+Edition+Front',
      'https://placehold.co/600x400/253690/white?text=Special+Edition+Back'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    category: 'jersey',
    inStock: true,
    sizesStock: {
      'S': 5,
      'M': 8,
      'L': 10,
      'XL': 5,
      'XXL': 3
    }
  },
  {
    id: '5',
    name: 'Vintage Jersey',
    description: 'Classic design inspired by historic La Masia kits. Perfect for fans who appreciate tradition.',
    price: 79.99,
    images: [
      'https://placehold.co/600x400/253690/FFCE00?text=Vintage+Jersey'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'jersey',
    inStock: true,
    sizesStock: {
      'S': 10,
      'M': 15,
      'L': 12,
      'XL': 8
    }
  },
  {
    id: '6',
    name: 'Youth Home Jersey',
    description: 'The official La Masia home jersey designed specifically for young fans. Same design as the adult version.',
    price: 69.99,
    images: [
      'https://placehold.co/600x400/navy/white?text=Youth+Jersey'
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    category: 'jersey',
    inStock: true,
    sizesStock: {
      'XS': 15,
      'S': 20,
      'M': 20,
      'L': 15
    }
  },
  {
    id: '7',
    name: 'Goalkeeper Jersey',
    description: 'Official goalkeeper jersey with padded elbows and distinctive design.',
    price: 94.99,
    images: [
      'https://placehold.co/600x400/333333/yellow?text=Goalkeeper+Jersey'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'jersey',
    inStock: true,
    sizesStock: {
      'S': 8,
      'M': 10,
      'L': 12,
      'XL': 8
    }
  },
  {
    id: '8',
    name: 'Third Kit Jersey',
    description: 'The official La Masia third kit for special matches and European competitions.',
    price: 89.99,
    images: [
      'https://placehold.co/600x400/ffffff/253690?text=Third+Kit'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'jersey',
    inStock: true,
    sizesStock: {
      'S': 10,
      'M': 15,
      'L': 15,
      'XL': 10
    }
  }
];

// List of Egyptian governorates
export const EGYPT_GOVERNORATES = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'الدقهلية',
  'البحر الأحمر',
  'البحيرة',
  'الفيوم',
  'الغربية',
  'الإسماعيلية',
  'المنوفية',
  'المنيا',
  'القليوبية',
  'الوادي الجديد',
  'السويس',
  'اسوان',
  'اسيوط',
  'بني سويف',
  'بورسعيد',
  'دمياط',
  'الشرقية',
  'جنوب سيناء',
  'كفر الشيخ',
  'مطروح',
  'الأقصر',
  'قنا',
  'شمال سيناء',
  'سوهاج'
];

// Default shipping costs (used as fallback)
export const DEFAULT_SHIPPING_COSTS: { [key: string]: number } = {
  'القاهرة': 50,
  'الجيزة': 50,
  'الإسكندرية': 60,
  'الدقهلية': 70,
  'البحر الأحمر': 100,
  'البحيرة': 70,
  'الفيوم': 60,
  'الغربية': 70,
  'الإسماعيلية': 80,
  'المنوفية': 70,
  'المنيا': 80,
  'القليوبية': 60,
  'الوادي الجديد': 120,
  'السويس': 80,
  'اسوان': 120,
  'اسيوط': 100,
  'بني سويف': 80,
  'بورسعيد': 90,
  'دمياط': 90,
  'الشرقية': 70,
  'جنوب سيناء': 120,
  'كفر الشيخ': 80,
  'مطروح': 120,
  'الأقصر': 120,
  'قنا': 100,
  'شمال سيناء': 120,
  'سوهاج': 100
}; 