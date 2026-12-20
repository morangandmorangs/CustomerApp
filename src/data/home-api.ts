import { mockHomeFeed } from './mock-home-feed';
import type { HomeFeed } from './types';

/** The home feed's static sections; products come from the catalogue (admin-added), not from here. */
export async function fetchHomeFeed(): Promise<HomeFeed> {
  return mockHomeFeed;
}
