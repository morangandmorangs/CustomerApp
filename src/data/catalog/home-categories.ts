/**
 * The home screen's "Shop by Category" row. Each one opens a category
 * (`CATEGORIES` slug) narrowed to some of its sub-categories, or all of it when
 * there are none. The photos are the catalogue's own product photos (the same
 * URLs localMart-BE's catalogSeeder uses), sized down for the 76px tiles.
 */
export type HomeCategory = {
  id: string;
  name: string;
  image: string | number;
  category: string;
  subCategories?: string[];
};

const pexels = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=240`;
const commons = (file: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=240`;

export const HOME_CATEGORIES: HomeCategory[] = [
  {
    id: 'vegetables',
    name: 'Vegetables',
    image: pexels(6824476),
    category: 'livestock-vegetables',
    subCategories: ['seasonal-vegetables', 'leafy-greens-herbs'],
  },
  {
    id: 'fruits',
    name: 'Fruits',
    image: require('../../../assets/images/products/fresh-fruits.jpg'),
    category: 'livestock-vegetables',
    subCategories: ['fruits'],
  },
  { id: 'grains', name: 'Grains', image: pexels(5167396), category: 'grocery', subCategories: ['rice-atta-dal'] },
  { id: 'dairy', name: 'Dairy', image: pexels(17748230), category: 'grocery', subCategories: ['dairy-bakery'] },
  {
    id: 'fish-meat',
    name: 'Fish & Meat',
    image: pexels(14062105),
    category: 'livestock-vegetables',
    subCategories: ['fresh-fish', 'chicken-duck-mutton'],
  },
  {
    id: 'spices',
    name: 'Spices',
    image: commons('Red Chili Powder (Lall Mirch) (49695826571).jpg'),
    category: 'grocery',
    subCategories: ['oil-ghee-spices'],
  },
  { id: 'groceries', name: 'Groceries', image: pexels(5951182), category: 'grocery' },
];
