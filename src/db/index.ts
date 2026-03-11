import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Item, ItemPhoto, Room } from '../types';

interface InventoryDB extends DBSchema {
  rooms: {
    key: string;
    value: Room;
    indexes: { 'by-name': string };
  };
  items: {
    key: string;
    value: Item;
    indexes: {
      'by-room': string;
      'by-category': string;
      'by-name': string;
    };
  };
  photos: {
    key: string;
    value: ItemPhoto;
    indexes: { 'by-item': string };
  };
}

let dbInstance: IDBPDatabase<InventoryDB> | null = null;

async function getDB(): Promise<IDBPDatabase<InventoryDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<InventoryDB>('home-inventory', 1, {
    upgrade(db) {
      const roomStore = db.createObjectStore('rooms', { keyPath: 'id' });
      roomStore.createIndex('by-name', 'name');

      const itemStore = db.createObjectStore('items', { keyPath: 'id' });
      itemStore.createIndex('by-room', 'roomId');
      itemStore.createIndex('by-category', 'category');
      itemStore.createIndex('by-name', 'name');

      const photoStore = db.createObjectStore('photos', { keyPath: 'id' });
      photoStore.createIndex('by-item', 'itemId');
    },
  });

  return dbInstance;
}

// Room operations
export async function getAllRooms(): Promise<Room[]> {
  const db = await getDB();
  return db.getAll('rooms');
}

export async function getRoom(id: string): Promise<Room | undefined> {
  const db = await getDB();
  return db.get('rooms', id);
}

export async function saveRoom(room: Room): Promise<void> {
  const db = await getDB();
  await db.put('rooms', room);
}

export async function deleteRoom(id: string): Promise<void> {
  const db = await getDB();
  // Delete all items in this room first
  const items = await db.getAllFromIndex('items', 'by-room', id);
  const tx = db.transaction(['items', 'photos', 'rooms'], 'readwrite');
  for (const item of items) {
    for (const photoId of item.photoIds) {
      await tx.objectStore('photos').delete(photoId);
    }
    await tx.objectStore('items').delete(item.id);
  }
  await tx.objectStore('rooms').delete(id);
  await tx.done;
}

// Item operations
export async function getAllItems(): Promise<Item[]> {
  const db = await getDB();
  return db.getAll('items');
}

export async function getItem(id: string): Promise<Item | undefined> {
  const db = await getDB();
  return db.get('items', id);
}

export async function getItemsByRoom(roomId: string): Promise<Item[]> {
  const db = await getDB();
  return db.getAllFromIndex('items', 'by-room', roomId);
}

export async function saveItem(item: Item): Promise<void> {
  const db = await getDB();
  await db.put('items', item);
}

export async function deleteItem(id: string): Promise<void> {
  const db = await getDB();
  const item = await db.get('items', id);
  if (!item) return;
  const tx = db.transaction(['items', 'photos'], 'readwrite');
  for (const photoId of item.photoIds) {
    await tx.objectStore('photos').delete(photoId);
  }
  await tx.objectStore('items').delete(id);
  await tx.done;
}

// Photo operations
export async function savePhoto(photo: ItemPhoto): Promise<void> {
  const db = await getDB();
  await db.put('photos', photo);
}

export async function getPhoto(id: string): Promise<ItemPhoto | undefined> {
  const db = await getDB();
  return db.get('photos', id);
}

export async function getPhotosByItem(itemId: string): Promise<ItemPhoto[]> {
  const db = await getDB();
  return db.getAllFromIndex('photos', 'by-item', itemId);
}

export async function deletePhoto(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('photos', id);
}

// Export/Import
export async function exportAllData(): Promise<{
  rooms: Room[];
  items: Item[];
  photos: { id: string; itemId: string; createdAt: string; dataUrl: string }[];
}> {
  const db = await getDB();
  const rooms = await db.getAll('rooms');
  const items = await db.getAll('items');
  const rawPhotos = await db.getAll('photos');

  const photos = await Promise.all(
    rawPhotos.map(async (p) => {
      const reader = new FileReader();
      const dataUrl = await new Promise<string>((resolve) => {
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(p.blob);
      });
      return { id: p.id, itemId: p.itemId, createdAt: p.createdAt, dataUrl };
    })
  );

  return { rooms, items, photos };
}

export async function importAllData(data: {
  rooms: Room[];
  items: Item[];
  photos: { id: string; itemId: string; createdAt: string; dataUrl: string }[];
}): Promise<{ rooms: number; items: number; photos: number }> {
  const db = await getDB();

  // Clear existing data first
  const clearTx = db.transaction(['rooms', 'items', 'photos'], 'readwrite');
  await clearTx.objectStore('rooms').clear();
  await clearTx.objectStore('items').clear();
  await clearTx.objectStore('photos').clear();
  await clearTx.done;

  // Import rooms
  for (const room of data.rooms) {
    await db.put('rooms', room);
  }

  // Import items
  for (const item of data.items) {
    await db.put('items', item);
  }

  // Import photos (convert dataUrl back to Blob)
  let photoCount = 0;
  for (const photo of data.photos) {
    try {
      const res = await fetch(photo.dataUrl);
      const blob = await res.blob();
      // Create a smaller thumbnail from the blob
      const thumbRes = await fetch(photo.dataUrl);
      const thumbBlob = await thumbRes.blob();
      await db.put('photos', {
        id: photo.id,
        itemId: photo.itemId,
        blob,
        thumbnail: thumbBlob,
        createdAt: photo.createdAt,
      });
      photoCount++;
    } catch {
      console.warn(`Failed to import photo ${photo.id}`);
    }
  }

  return {
    rooms: data.rooms.length,
    items: data.items.length,
    photos: photoCount,
  };
}

export async function exportItemsCSV(): Promise<string> {
  const db = await getDB();
  const items = await db.getAll('items');
  const rooms = await db.getAll('rooms');
  const roomMap = new Map(rooms.map((r) => [r.id, r.name]));

  const headers = [
    'Name',
    'Description',
    'Room',
    'Category',
    'Tags',
    'Purchase Date',
    'Estimated Value',
    'Condition',
    'Notes',
    'Created',
  ];

  const rows = items.map((item) => [
    `"${item.name.replace(/"/g, '""')}"`,
    `"${item.description.replace(/"/g, '""')}"`,
    `"${roomMap.get(item.roomId) || 'Unknown'}"`,
    `"${item.category}"`,
    `"${item.tags.join(', ')}"`,
    `"${item.purchaseDate}"`,
    item.estimatedValue?.toString() || '',
    `"${item.condition}"`,
    `"${item.notes.replace(/"/g, '""')}"`,
    `"${item.createdAt}"`,
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['rooms', 'items', 'photos'], 'readwrite');
  await tx.objectStore('rooms').clear();
  await tx.objectStore('items').clear();
  await tx.objectStore('photos').clear();
  await tx.done;
}

export async function getStats(): Promise<{
  totalItems: number;
  totalRooms: number;
  totalPhotos: number;
  totalValue: number;
  byRoom: { roomId: string; roomName: string; count: number }[];
  byCategory: { category: string; count: number }[];
}> {
  const db = await getDB();
  const items = await db.getAll('items');
  const rooms = await db.getAll('rooms');
  const photoCount = await db.count('photos');
  const roomMap = new Map(rooms.map((r) => [r.id, r.name]));

  const byRoom = new Map<string, number>();
  const byCategory = new Map<string, number>();
  let totalValue = 0;

  for (const item of items) {
    byRoom.set(item.roomId, (byRoom.get(item.roomId) || 0) + 1);
    if (item.category) {
      byCategory.set(item.category, (byCategory.get(item.category) || 0) + 1);
    }
    if (item.estimatedValue) {
      totalValue += item.estimatedValue;
    }
  }

  return {
    totalItems: items.length,
    totalRooms: rooms.length,
    totalPhotos: photoCount,
    totalValue,
    byRoom: Array.from(byRoom.entries()).map(([roomId, count]) => ({
      roomId,
      roomName: roomMap.get(roomId) || 'Unknown',
      count,
    })),
    byCategory: Array.from(byCategory.entries()).map(([category, count]) => ({
      category,
      count,
    })),
  };
}
