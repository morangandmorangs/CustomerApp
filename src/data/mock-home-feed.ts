import type { HomeFeed } from './types';

/** Mock home feed with the items listed in DESIGN.md. Replace with the category/CMS API. */
export const mockHomeFeed: HomeFeed = {
  searchHints: ['fresh rohu fish', 'onions', 'puja samagri', 'paracetamol', 'electrician'],
  chips: [
    { id: 'all', label: 'All', icon: 'layout-grid', view: 'all' },
    { id: 'grocery', label: 'Grocery', icon: 'shopping-basket', view: 'grocery' },
    { id: 'events', label: 'Events', icon: 'party-popper', view: 'events' },
    { id: 'services', label: 'Services', icon: 'wrench', view: 'services' },
    {
      id: 'local-ride',
      label: 'Local Ride',
      icon: 'car-taxi-front',
      view: 'coming-soon',
      blurb: 'Rides around town with drivers near you, booked right here in Local Mart.',
    },
  ],
  services: [
    {
      id: 'vegetables-livestock',
      title: 'Vegetables & Livestock',
      subtitle: 'Fresh from local farms',
      icon: 'carrot',
      tint: 'produce',
    },
    {
      id: 'local-shops',
      title: 'Local Shops',
      subtitle: 'Kirana, bakeries & more',
      icon: 'store',
      tint: 'shops',
    },
    {
      id: 'medicines',
      title: 'Medicines',
      subtitle: 'From nearby pharmacies',
      icon: 'pill',
      tint: 'medicines',
    },
    {
      id: 'services',
      title: 'Services',
      subtitle: 'Electricians, tailors, repairs',
      icon: 'wrench',
      tint: 'services',
    },
  ],
  rails: [
    {
      id: 'vegetables',
      title: 'Vegetables',
      tint: 'vegetables',
      items: [
        { id: 'onion', name: 'Onion', icon: 'sprout', image: require('../../assets/images/products/onion.jpg') },
        { id: 'potato', name: 'Potato', icon: 'bean', image: 'https://images.pexels.com/photos/4110464/pexels-photo-4110464.jpeg?auto=compress&cs=tinysrgb&w=400' },
        { id: 'tomato', name: 'Tomato', icon: 'cherry', image: 'https://images.pexels.com/photos/533280/pexels-photo-533280.jpeg?auto=compress&cs=tinysrgb&w=400' },
        { id: 'leafy-greens', name: 'Leafy Greens', icon: 'leaf', image: 'https://images.pexels.com/photos/6824476/pexels-photo-6824476.jpeg?auto=compress&cs=tinysrgb&w=400' },
        { id: 'brinjal', name: 'Brinjal', icon: 'bean', image: require('../../assets/images/products/brinjal.jpg') },
        { id: 'green-chilli', name: 'Green Chilli', icon: 'flame', image: require('../../assets/images/products/green-chilli.jpg') },
        { id: 'cauliflower', name: 'Cauliflower', icon: 'flower-2', image: require('../../assets/images/products/cauliflower.jpg') },
        { id: 'fresh-fruits', name: 'Fresh Fruits', icon: 'apple', image: require('../../assets/images/products/fresh-fruits.jpg') },
      ],
    },
    {
      id: 'livestock-meat-fish',
      title: 'Livestock, Meat & Fish',
      tint: 'livestock',
      items: [
        { id: 'desi-chicken', name: 'Desi Chicken', icon: 'drumstick', image: 'https://images.pexels.com/photos/6107725/pexels-photo-6107725.jpeg?auto=compress&cs=tinysrgb&w=400' },
        { id: 'duck', name: 'Duck', icon: 'bird', image: 'https://images.pexels.com/photos/11355643/pexels-photo-11355643.jpeg?auto=compress&cs=tinysrgb&w=400' },
        { id: 'farm-eggs', name: 'Farm Eggs', icon: 'egg', image: 'https://images.pexels.com/photos/1556707/pexels-photo-1556707.jpeg?auto=compress&cs=tinysrgb&w=400' },
        { id: 'rohu-fish', name: 'Rohu Fish', icon: 'fish', image: 'https://images.pexels.com/photos/14062105/pexels-photo-14062105.jpeg?auto=compress&cs=tinysrgb&w=400' },
        { id: 'goat-meat', name: 'Goat Meat', icon: 'beef', image: require('../../assets/images/products/goat-meat.jpg') },
        { id: 'pork', name: 'Pork', icon: 'ham', image: require('../../assets/images/products/pork.jpg') },
        { id: 'pigeon', name: 'Pigeon', icon: 'bird', image: require('../../assets/images/products/pigeon.jpg') },
        { id: 'dry-fish', name: 'Dry Fish', icon: 'fish-symbol', image: require('../../assets/images/products/dry-fish.jpg') },
      ],
    },
    {
      id: 'snacks-drinks',
      title: 'Snacks & Drinks',
      tint: 'snacks',
      items: [
        { id: 'chips-namkeen', name: 'Chips & Namkeen', icon: 'popcorn', image: require('../../assets/images/products/chips-namkeen.jpg') },
        { id: 'biscuits', name: 'Biscuits', icon: 'cookie', image: 'https://images.pexels.com/photos/31909870/pexels-photo-31909870.jpeg?auto=compress&cs=tinysrgb&w=400' },
        { id: 'cold-drinks', name: 'Cold Drinks', icon: 'cup-soda', image: require('../../assets/images/products/cold-drinks.jpg') },
        { id: 'juices', name: 'Juices', icon: 'citrus', image: require('../../assets/images/products/juices.jpg') },
        { id: 'tea-coffee', name: 'Tea & Coffee', icon: 'coffee', image: require('../../assets/images/products/tea-coffee.jpg') },
        { id: 'mishti', name: 'Mishti', icon: 'cake-slice', image: require('../../assets/images/products/mishti.jpg') },
        { id: 'pitha', name: 'Pitha', icon: 'croissant', image: require('../../assets/images/products/pitha.jpg') },
        { id: 'ice-cream', name: 'Ice Cream', icon: 'ice-cream-cone', image: require('../../assets/images/products/ice-cream.jpg') },
      ],
    },
  ],
};
