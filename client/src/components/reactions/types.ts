export interface FloatingReact {
  id: number;
  emoji: string;
  /** Posición normalizada (0..1) respecto al viewport, igual para ambos dispositivos. */
  x: number;
  y: number;
  /** Deriva horizontal aleatoria en px para que no se apilen todos en la misma columna. */
  drift: number;
}

export interface ReactionControls {
  bar: string[];
  armedEmoji: string | null;
  armEmoji: (emoji: string) => void;
  disarm: () => void;
  toggleInBar: (emoji: string) => void;
  addToBar: (raw: string) => boolean;
}

export const DEFAULT_REACTION_BAR = ['♥', '✦', '★', '😂', '🥺', '🔥'];

export const REACTION_PRESETS = [
  '♥', '✦', '★', '😂', '🥺', '🔥', '😍', '🥰',
  '😘', '😮', '😭', '🤯', '👏', '💖', '💜', '🩷',
  '✨', '🌸', '🍿', '🎬', '👀', '💫', '🍓', '🎀',
  '🐱', '🦋', '🌙', '😴',
];

export const MIN_REACTION_BAR = 1;
export const MAX_REACTION_BAR = 8;

/** Toma un solo emoji (grapheme) de lo que escribió el usuario. */
export function firstEmoji(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const Segmenter = (Intl as any).Segmenter;
    if (Segmenter) {
      const iterator = new Segmenter('es', { granularity: 'grapheme' }).segment(trimmed)[Symbol.iterator]();
      const first = iterator.next();
      return first && !first.done ? first.value.segment : '';
    }
  } catch {}
  return Array.from(trimmed)[0] || '';
}
