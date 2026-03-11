# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Start Vite dev server
- `npm run build` — TypeScript check + Vite production build
- `npm run lint` — ESLint (flat config, eslint.config.js)
- `npm run preview` — Preview production build locally

No test framework is configured.

## Architecture

**Home inventory PWA** built with React 19, TypeScript, Vite 7, and IndexedDB (via `idb` library). Designed as a mobile-first app (max-width 500px) with offline support via `vite-plugin-pwa`/Workbox.

### Data layer

- **`src/db/index.ts`** — All IndexedDB operations (singleton pattern). Three object stores: `rooms`, `items`, `photos`. Photos store binary Blobs (full + thumbnail), not URLs. Export/import converts blobs to/from data URLs for JSON serialization.
- **`src/types/index.ts`** — Core types (`Room`, `Item`, `ItemPhoto`) plus constants (`CATEGORIES`, `CONDITIONS`, `DEFAULT_ROOMS`).
- **`src/hooks/useItems.ts`** and **`src/hooks/useRooms.ts`** — React hooks wrapping db operations with local state management. These are the primary interface pages use to read/write data.
- **`src/utils/photo.ts`** — Photo processing (resize/compress via canvas).

### Routing & UI

React Router v7 with `BrowserRouter`. Routes defined in `src/App.tsx`:
- `/` Home, `/rooms` list, `/rooms/:roomId` detail, `/add` new item, `/item/:itemId` detail, `/search`, `/more` (settings/export)
- `src/components/BottomNav.tsx` — Persistent bottom tab navigation
- All styling is inline (no CSS framework or stylesheets beyond index.css)

### Key patterns

- IDs are UUIDs (via `uuid` package)
- Photos are processed client-side (resized to blob + thumbnail) before storage
- Items reference photos by ID array (`photoIds`); photos reference back via `itemId`
- Room deletion cascades: deletes all items and their photos in a single transaction
