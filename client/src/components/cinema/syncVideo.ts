import { decideSync, PlaybackState } from '../../lib/sync';

export interface SyncVideoOpts {
  v: HTMLVideoElement;
  playback: PlaybackState;
  now: number;
  effVol: number;
  waitOnBuffer: boolean;
  peerBuffering: boolean;
  someoneSpeaking: boolean;
  lastSpeechAt: number;
  suppressEventsUntil: React.MutableRefObject<number>;
  lastSeekAtRef: React.MutableRefObject<number>;
  hasUserInteractedRef: React.MutableRefObject<boolean>;
  setCurrentPos: (pos: number) => void;
  setDuration: (d: number) => void;
  setIsPlaying: (b: boolean) => void;
  setAutoplayBlocked: (b: boolean) => void;
  onAutoplayBlockedChange?: (b: boolean) => void;
}

const videoWatch = new WeakMap<HTMLVideoElement, { pos: number; stuckAt: number; playAt: number; recoverAt: number }>();

export function syncVideoFrame(opts: SyncVideoOpts) {
  const { v, playback, now, effVol, someoneSpeaking, lastSpeechAt } = opts;
  const ts = Date.now();
  let w = videoWatch.get(v);
  if (!w) { w = { pos: v.currentTime || 0, stuckAt: 0, playAt: 0, recoverAt: 0 }; videoWatch.set(v, w); }

  if (Math.abs(v.volume - effVol) > 0.015) { try { v.volume = effVol; } catch {} }
  if (effVol > 0 && v.muted && opts.hasUserInteractedRef.current) v.muted = false;
  opts.setCurrentPos(v.currentTime || 0);
  if (v.duration && Number.isFinite(v.duration)) opts.setDuration(v.duration);

  const shouldPlay = playback.playing;
  if (v.error && v.currentSrc && ts - w.recoverAt > 5000) {
    w.recoverAt = ts; w.stuckAt = 0;
    const saved = v.currentTime || 0;
    v.load();
    if (saved > 0.5) v.currentTime = saved;
  }

  if (!v.seeking) {
    const dec = decideSync(v.currentTime || 0, { ...playback, playing: shouldPlay }, now);
    const recentlySpoke = someoneSpeaking || ts - lastSpeechAt < 2200;
    if (dec.action === 'seek' && ts - opts.lastSeekAtRef.current > 3500) {
      opts.suppressEventsUntil.current = ts + 1000;
      opts.lastSeekAtRef.current = ts;
      v.currentTime = dec.target;
      if (v.playbackRate !== 1) v.playbackRate = 1;
    } else if (dec.action === 'rate' && !recentlySpoke) {
      if (Math.abs(v.playbackRate - dec.rate) > 0.01) v.playbackRate = dec.rate;
    } else if (v.playbackRate !== 1) {
      v.playbackRate = 1;
    }
  }

  if (shouldPlay && v.paused && !v.seeking && ts - w.playAt > 800) {
    w.playAt = ts;
    opts.suppressEventsUntil.current = ts + 1000;
    v.play()
      .then(() => { opts.setAutoplayBlocked(false); opts.onAutoplayBlockedChange?.(false); })
      .catch((err: any) => {
        if (err?.name === 'NotAllowedError') {
          v.muted = true; v.play().catch(() => {});
          opts.setAutoplayBlocked(true); opts.onAutoplayBlockedChange?.(true);
        }
      });
  } else if (!shouldPlay && !v.paused) {
    opts.suppressEventsUntil.current = ts + 1000;
    v.pause();
  }

  const cur = v.currentTime || 0;
  if (shouldPlay && !v.paused && Math.abs(cur - w.pos) < 0.05 && v.readyState < 3) {
    if (!w.stuckAt) w.stuckAt = ts;
    else if (ts - w.stuckAt > 5500 && ts - w.recoverAt > 6000) {
      w.recoverAt = ts; w.stuckAt = 0;
      v.currentTime = Math.max(0, cur + 0.01);
    }
  } else {
    w.pos = cur; w.stuckAt = 0;
  }
  opts.setIsPlaying(!v.paused);
}
