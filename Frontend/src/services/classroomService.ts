import { mockClassrooms } from '../data/mockData';
import type { Classroom } from '../types';
import { mockDelay } from './apiClient';

// GET /api/classrooms
export async function getClassrooms(): Promise<Classroom[]> {
  return mockDelay(mockClassrooms);
}

// GET /api/classrooms/:id
export async function getClassroomById(id: string): Promise<Classroom | undefined> {
  return mockDelay(mockClassrooms.find(c => c.id === id));
}

// POST /api/classrooms/:id/notify-faculty
export async function notifyFaculty(_id: string): Promise<{ success: boolean }> {
  return mockDelay({ success: true }, 600);
}
