import { useState, useEffect, useCallback } from 'react';
import { v4 as uuid } from 'uuid';
import type { Item, ItemPhoto } from '../types';
import * as db from '../db';
import { processPhoto } from '../utils/photo';

export function useItems(roomId?: string) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = roomId ? await db.getItemsByRoom(roomId) : await db.getAllItems();
    setItems(data.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    setLoading(false);
  }, [roomId]);

  useEffect(() => {
    load();
  }, [load]);

  const addItem = useCallback(
    async (
      input: Omit<Item, 'id' | 'photoIds' | 'createdAt' | 'updatedAt'>,
      photos: File[]
    ) => {
      const now = new Date().toISOString();
      const photoIds: string[] = [];

      for (const file of photos) {
        const { blob, thumbnail } = await processPhoto(file);
        const photo: ItemPhoto = {
          id: uuid(),
          itemId: '', // will be set below
          blob,
          thumbnail,
          createdAt: now,
        };
        photoIds.push(photo.id);
        // temporarily store, we'll update itemId after
        await db.savePhoto({ ...photo, itemId: 'pending' });
      }

      const item: Item = {
        ...input,
        id: uuid(),
        photoIds,
        createdAt: now,
        updatedAt: now,
      };

      // Update photo itemIds
      for (const photoId of photoIds) {
        const photo = await db.getPhoto(photoId);
        if (photo) {
          await db.savePhoto({ ...photo, itemId: item.id });
        }
      }

      await db.saveItem(item);
      await load();
      return item;
    },
    [load]
  );

  const updateItem = useCallback(
    async (
      id: string,
      updates: Partial<Omit<Item, 'id' | 'createdAt'>>,
      newPhotos?: File[]
    ) => {
      const existing = await db.getItem(id);
      if (!existing) return;

      const now = new Date().toISOString();
      const newPhotoIds: string[] = [];

      if (newPhotos && newPhotos.length > 0) {
        for (const file of newPhotos) {
          const { blob, thumbnail } = await processPhoto(file);
          const photo: ItemPhoto = {
            id: uuid(),
            itemId: id,
            blob,
            thumbnail,
            createdAt: now,
          };
          newPhotoIds.push(photo.id);
          await db.savePhoto(photo);
        }
      }

      const updated: Item = {
        ...existing,
        ...updates,
        photoIds: [...(updates.photoIds ?? existing.photoIds), ...newPhotoIds],
        updatedAt: now,
      };

      await db.saveItem(updated);
      await load();
    },
    [load]
  );

  const removeItem = useCallback(
    async (id: string) => {
      await db.deleteItem(id);
      await load();
    },
    [load]
  );

  const removePhoto = useCallback(
    async (itemId: string, photoId: string) => {
      const item = await db.getItem(itemId);
      if (!item) return;
      await db.deletePhoto(photoId);
      const updated = {
        ...item,
        photoIds: item.photoIds.filter((p) => p !== photoId),
        updatedAt: new Date().toISOString(),
      };
      await db.saveItem(updated);
      await load();
    },
    [load]
  );

  return { items, loading, addItem, updateItem, removeItem, removePhoto, reload: load };
}
