import type { IconName } from '@/components/ui/icon';

/** Local services Local Mart will offer. Tyre services come first; more are added here. */
export type VehicleKind = 'two-wheeler' | 'four-wheeler';

export type TyreService = {
  id: string;
  label: string;
  detail: string;
  /** Vehicles the service is offered for. */
  vehicles: VehicleKind[];
};

export const VEHICLES: { id: VehicleKind; label: string; hint: string; icon: IconName }[] = [
  { id: 'two-wheeler', label: 'Two-wheeler', hint: 'Bike, scooter, moped', icon: 'bike' },
  { id: 'four-wheeler', label: 'Four-wheeler', hint: 'Car, jeep, van', icon: 'car-taxi-front' },
];

export const TYRE_SERVICES: TyreService[] = [
  {
    id: 'puncture',
    label: 'Puncture repair',
    detail: 'Find and fix a puncture, tube or tubeless.',
    vehicles: ['two-wheeler', 'four-wheeler'],
  },
  {
    id: 'replace',
    label: 'New tyre fitting',
    detail: 'Replace a worn or damaged tyre.',
    vehicles: ['two-wheeler', 'four-wheeler'],
  },
  {
    id: 'air',
    label: 'Air filling',
    detail: 'Fill to the right pressure.',
    vehicles: ['two-wheeler', 'four-wheeler'],
  },
  {
    id: 'balancing',
    label: 'Wheel balancing',
    detail: 'Stops shaking at speed and uneven wear.',
    vehicles: ['four-wheeler'],
  },
  {
    id: 'alignment',
    label: 'Wheel alignment',
    detail: 'Sets the wheels straight so the car does not pull.',
    vehicles: ['four-wheeler'],
  },
  {
    id: 'rotation',
    label: 'Tyre rotation',
    detail: 'Swap tyre positions for even wear.',
    vehicles: ['four-wheeler'],
  },
  {
    id: 'tube',
    label: 'Tube change',
    detail: 'Fit a new inner tube.',
    vehicles: ['two-wheeler'],
  },
];

export const TIME_SLOTS = ['As soon as possible', 'Today', 'Tomorrow'] as const;
