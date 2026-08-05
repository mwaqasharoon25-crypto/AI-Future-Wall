/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { getPersistentItem, setPersistentItem, removePersistentItem } from '../utils/persistentStorage';

export const DEFAULT_SIR_HAMZA_PHOTO = '/images/sir_hamza.jpg';
export const SIR_HAMZA_PHOTO_STORAGE_KEY = 'riphah_sir_hamza_photo_v2';
export const SIR_HAMZA_PHOTO_EVENT = 'sir-hamza-photo-changed';

export function getSirHamzaPhoto(): string {
  try {
    const saved = localStorage.getItem(SIR_HAMZA_PHOTO_STORAGE_KEY);
    if (saved && saved.trim()) {
      return saved.trim();
    }
  } catch (e) {
    console.error('Failed to read Sir Hamza photo from localStorage', e);
  }
  return DEFAULT_SIR_HAMZA_PHOTO;
}

export function setSirHamzaPhoto(url: string): void {
  const cleanUrl = url.trim() || DEFAULT_SIR_HAMZA_PHOTO;
  
  // Save asynchronously in IndexedDB + localStorage mirror
  setPersistentItem(SIR_HAMZA_PHOTO_STORAGE_KEY, cleanUrl).catch(console.warn);

  window.dispatchEvent(new CustomEvent(SIR_HAMZA_PHOTO_EVENT, { detail: cleanUrl }));
}

export function resetSirHamzaPhoto(): void {
  removePersistentItem(SIR_HAMZA_PHOTO_STORAGE_KEY).catch(console.warn);
  setSirHamzaPhoto(DEFAULT_SIR_HAMZA_PHOTO);
}

export function useSirHamzaPhoto(): [string, (url: string) => void, () => void] {
  const [photoUrl, setPhotoUrl] = useState<string>(getSirHamzaPhoto);

  useEffect(() => {
    let mounted = true;
    getPersistentItem<string>(SIR_HAMZA_PHOTO_STORAGE_KEY).then((saved) => {
      if (mounted && saved && saved.trim()) {
        setPhotoUrl(saved.trim());
      }
    });

    const handleChanged = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail) {
        setPhotoUrl(customEvent.detail);
      } else {
        setPhotoUrl(getSirHamzaPhoto());
      }
    };

    window.addEventListener(SIR_HAMZA_PHOTO_EVENT, handleChanged);
    return () => {
      mounted = false;
      window.removeEventListener(SIR_HAMZA_PHOTO_EVENT, handleChanged);
    };
  }, []);

  return [photoUrl, setSirHamzaPhoto, resetSirHamzaPhoto];
}
