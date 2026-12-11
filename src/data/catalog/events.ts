import type { IconName } from '@/components/ui/icon';

/**
 * Event planning: the customer picks an occasion and the number of guests, and the planner works out how
 * much of each item to order. Quantities are whole kilos, matched to the catalogue product whose name
 * contains `match`. An item no catalogue product matches is shown as "not available yet".
 */
export type EventType = {
  id: string;
  label: string;
  icon: IconName;
  blurb: string;
  /** Scales every item's per-guest amount: a wedding feast has more dishes than a small puja. */
  portion: number;
  /** Guest counts offered as quick picks. */
  quickGuests: number[];
  defaultGuests: number;
};

export type EventItem = {
  id: string;
  name: string;
  icon: IconName;
  /** Lower-case text found in the catalogue product's name. */
  match: string;
  /** Kilos per guest at `portion` 1. */
  perGuest: number;
};

export const EVENT_TYPES: EventType[] = [
  {
    id: 'wedding',
    label: 'Wedding',
    icon: 'gem',
    blurb: 'A full feast with several dishes.',
    portion: 1.3,
    quickGuests: [100, 200, 500, 1000],
    defaultGuests: 200,
  },
  {
    id: 'birthday',
    label: 'Birthday',
    icon: 'cake-slice',
    blurb: 'A party meal for family and friends.',
    portion: 0.9,
    quickGuests: [20, 50, 100, 150],
    defaultGuests: 50,
  },
  {
    id: 'puja',
    label: 'Puja & festival',
    icon: 'lamp',
    blurb: 'A simple meal for a gathering at home.',
    portion: 0.8,
    quickGuests: [25, 50, 100, 200],
    defaultGuests: 50,
  },
  {
    id: 'party',
    label: 'Other party',
    icon: 'party-popper',
    blurb: 'Get-togethers, receptions and more.',
    portion: 1,
    quickGuests: [25, 50, 100, 300],
    defaultGuests: 50,
  },
];

export const EVENT_ITEMS: EventItem[] = [
  { id: 'rice', name: 'Rice', icon: 'wheat', match: 'rice', perGuest: 0.15 },
  { id: 'atta', name: 'Atta / flour', icon: 'wheat', match: 'atta', perGuest: 0.05 },
  { id: 'dal', name: 'Dal', icon: 'bean', match: 'dal', perGuest: 0.05 },
  { id: 'potato', name: 'Potato', icon: 'bean', match: 'potato', perGuest: 0.1 },
  { id: 'onion', name: 'Onion', icon: 'sprout', match: 'onion', perGuest: 0.1 },
  { id: 'tomato', name: 'Tomato', icon: 'cherry', match: 'tomato', perGuest: 0.08 },
  { id: 'peeled-garlic', name: 'Peeled garlic', icon: 'sprout', match: 'peeled garlic', perGuest: 0.01 },
  { id: 'oil', name: 'Cooking oil', icon: 'droplets', match: 'oil', perGuest: 0.04 },
  { id: 'sugar', name: 'Sugar', icon: 'candy', match: 'sugar', perGuest: 0.04 },
  { id: 'salt', name: 'Salt', icon: 'sparkles', match: 'salt', perGuest: 0.01 },
];
