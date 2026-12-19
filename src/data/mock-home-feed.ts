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
  // Product rails come from the catalogue, never from bundled stand-ins.
  rails: [],
};
