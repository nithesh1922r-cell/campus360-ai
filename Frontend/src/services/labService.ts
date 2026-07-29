import { mockLabs } from '../data/mockData';
import type { Laboratory } from '../types';
import { mockDelay } from './apiClient';

// GET /api/labs
export async function getLabs(): Promise<Laboratory[]> {
  return mockDelay(mockLabs);
}

// GET /api/labs/:id
export async function getLabById(id: string): Promise<Laboratory | undefined> {
  return mockDelay(mockLabs.find(l => l.id === id));
}
