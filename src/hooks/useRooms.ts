import { useState, useEffect, useCallback } from 'react';
import { v4 as uuid } from 'uuid';
import type { Room } from '../types';
import { DEFAULT_ROOMS } from '../types';
import * as db from '../db';

// Module-level lock to prevent multiple instances from seeding simultaneously
let seedingPromise: Promise<void> | null = null;

async function seedDefaultRooms(): Promise<void> {
  const existing = await db.getAllRooms();
  if (existing.length > 0) return;

  const now = new Date().toISOString();
  const defaults: Room[] = DEFAULT_ROOMS.map((r) => ({
    ...r,
    id: uuid(),
    createdAt: now,
    updatedAt: now,
  }));
  for (const room of defaults) {
    await db.saveRoom(room);
  }
}

export function useRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);

    // Ensure seeding only runs once across all hook instances
    if (!seedingPromise) {
      seedingPromise = seedDefaultRooms();
    }
    await seedingPromise;

    const data = await db.getAllRooms();
    setRooms(data.sort((a, b) => a.name.localeCompare(b.name)));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addRoom = useCallback(
    async (name: string, icon: string, color: string) => {
      const now = new Date().toISOString();
      const room: Room = { id: uuid(), name, icon, color, createdAt: now, updatedAt: now };
      await db.saveRoom(room);
      await load();
      return room;
    },
    [load]
  );

  const updateRoom = useCallback(
    async (id: string, updates: Partial<Pick<Room, 'name' | 'icon' | 'color'>>) => {
      const existing = await db.getRoom(id);
      if (!existing) return;
      const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() };
      await db.saveRoom(updated);
      await load();
    },
    [load]
  );

  const removeRoom = useCallback(
    async (id: string) => {
      await db.deleteRoom(id);
      await load();
    },
    [load]
  );

  return { rooms, loading, addRoom, updateRoom, removeRoom, reload: load };
}
