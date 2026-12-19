import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_REACTION_BAR,
  MAX_REACTION_BAR,
  MIN_REACTION_BAR,
  ReactionControls,
  firstEmoji,
} from './types';

const STORAGE_KEY = 'druo.reactionBar';

function loadReactionBar(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(parsed)) {
      const unique: string[] = [];
      for (const item of parsed) {
        if (typeof item !== 'string') continue;
        const emoji = item.trim();
        if (!emoji || unique.includes(emoji)) continue;
        unique.push(emoji);
        if (unique.length >= MAX_REACTION_BAR) break;
      }
      if (unique.length >= MIN_REACTION_BAR) return unique;
    }
  } catch {}
  return [...DEFAULT_REACTION_BAR];
}

export function useReactionBar(): ReactionControls {
  const [bar, setBar] = useState<string[]>(loadReactionBar);
  const [armedEmoji, setArmedEmoji] = useState<string | null>(null);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(bar)); } catch {}
  }, [bar]);

  useEffect(() => {
    if (armedEmoji && !bar.includes(armedEmoji)) setArmedEmoji(null);
  }, [bar, armedEmoji]);

  const armEmoji = useCallback((emoji: string) => {
    setArmedEmoji((prev) => (prev === emoji ? null : emoji));
  }, []);

  const disarm = useCallback(() => setArmedEmoji(null), []);

  const toggleInBar = useCallback((emoji: string) => {
    setBar((prev) => {
      if (prev.includes(emoji)) {
        return prev.length > MIN_REACTION_BAR ? prev.filter((e) => e !== emoji) : prev;
      }
      return prev.length < MAX_REACTION_BAR ? [...prev, emoji] : prev;
    });
  }, []);

  const addToBar = useCallback((raw: string): boolean => {
    const emoji = firstEmoji(raw);
    if (!emoji || bar.includes(emoji) || bar.length >= MAX_REACTION_BAR) return false;
    setBar((prev) => (prev.includes(emoji) || prev.length >= MAX_REACTION_BAR ? prev : [...prev, emoji]));
    return true;
  }, [bar]);

  useEffect(() => {
    if (!armedEmoji) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setArmedEmoji(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [armedEmoji]);

  return { bar, armedEmoji, armEmoji, disarm, toggleInBar, addToBar };
}
