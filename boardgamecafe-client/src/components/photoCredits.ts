import { useEffect, useState } from 'react';

export interface PhotoCredit {
  file: string;
  source: string;
  license: string;
  licenseUrl: string;
  author: string;
}

let cache: Promise<Record<string, PhotoCredit>> | null = null;

/** Attribution for the Wikimedia Commons photos in /public/games (credits.json). */
export function loadPhotoCredits() {
  cache ??= fetch('/games/credits.json')
    .then(r => (r.ok ? r.json() : {}))
    .catch(() => ({}));
  return cache;
}

/** Credit for a local game photo URL like "/games/catan.jpg", if we have one. */
export function usePhotoCredit(imageUrl?: string | null) {
  const [credit, setCredit] = useState<PhotoCredit | null>(null);
  useEffect(() => {
    const m = imageUrl?.match(/^\/games\/([\w-]+)\.jpg$/);
    if (!m) { setCredit(null); return; }
    let alive = true;
    loadPhotoCredits().then(all => { if (alive) setCredit(all[m[1]] ?? null); });
    return () => { alive = false; };
  }, [imageUrl]);
  return credit;
}
