import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Group, Person, Meeting, AppData } from './types';

function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

interface FriendsStore extends AppData {
  addGroup: (g: Omit<Group, 'id'>) => void;
  updateGroup: (id: string, updates: Partial<Omit<Group, 'id'>>) => void;
  deleteGroup: (id: string) => void;

  addPerson: (p: Omit<Person, 'id'>) => void;
  updatePerson: (id: string, updates: Partial<Omit<Person, 'id'>>) => void;
  deletePerson: (id: string) => void;

  addMeeting: (m: Omit<Meeting, 'id'>) => void;
  deleteMeeting: (id: string) => void;

  importData: (data: AppData) => void;
}

export const useStore = create<FriendsStore>()(
  persist(
    (set) => ({
      groups: [],
      persons: [],
      meetings: [],

      addGroup: (g) =>
        set((s) => ({ groups: [...s.groups, { ...g, id: uid() }] })),
      updateGroup: (id, updates) =>
        set((s) => ({
          groups: s.groups.map((g) => (g.id === id ? { ...g, ...updates } : g)),
        })),
      deleteGroup: (id) =>
        set((s) => ({
          groups: s.groups.filter((g) => g.id !== id),
          persons: s.persons.map((p) => ({
            ...p,
            groupIds: p.groupIds.filter((gid) => gid !== id),
          })),
        })),

      addPerson: (p) =>
        set((s) => ({ persons: [...s.persons, { ...p, id: uid() }] })),
      updatePerson: (id, updates) =>
        set((s) => ({
          persons: s.persons.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        })),
      deletePerson: (id) =>
        set((s) => ({
          persons: s.persons.filter((p) => p.id !== id),
          meetings: s.meetings
            .map((m) => ({ ...m, personIds: m.personIds.filter((pid) => pid !== id) }))
            .filter((m) => m.personIds.length > 0),
        })),

      addMeeting: (m) =>
        set((s) => ({ meetings: [...s.meetings, { ...m, id: uid() }] })),
      deleteMeeting: (id) =>
        set((s) => ({ meetings: s.meetings.filter((m) => m.id !== id) })),

      importData: (data) => set(() => data),
    }),
    { name: 'friends-tracker-v1' }
  )
);
