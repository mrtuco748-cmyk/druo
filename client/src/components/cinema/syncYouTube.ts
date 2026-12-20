import { expectedPosition, PlaybackState } from '../../lib/sync';
import { RoomSource } from './types';

export interface SyncYtOpts {
  p: any;
  source: RoomSource;
  playback: PlaybackState;
  now: number;
  effVol: number;
  duration: number;
  waitOnBuffer: boolean;
  peerBuffering: boolean;
  currentPlaylistIdxRef: React.MutableRefObject<number>;
  suppressEventsUntil: React.MutableRefObject<number>;
  lastSeekAtRef: React.MutableRefObject<number>;
  setPlaylistIdx: (idx: number) => void;
  setCurrentPos: (pos: number) => void;
  setDuration: (d: number) => void;
  jumpToPlaylistIndex: (idx: number, emit?: boolean) => void;
}

const ytWatch = new WeakMap<object, { playAt: number; pauseAt: number; stuckAt: number; recoverAt: number }>();

export function syncYouTubeFrame(opts: SyncYtOpts) {
  const { p, source, playback, now, effVol, duration } = opts;
  if (!p || typeof p.getCurrentTime !== 'function') return;
  const ts = Date.now();
  let w = ytWatch.get(p);
  if (!w) { w = { playAt: 0, pauseAt: 0, stuckAt: 0, recoverAt: 0 }; ytWatch.set(p, w); }

  try { p.setVolume?.(Math.round(effVol * 100)); } catch {}

  const target = expectedPosition(playback, now);
  if (source.playlist?.length && typeof playback.playlistIndex === 'number' &&
    playback.playlistIndex !== opts.currentPlaylistIdxRef.current && source.playlist[playback.playlistIndex]) {
    opts.currentPlaylistIdxRef.current = playback.playlistIndex;
    opts.setPlaylistIdx(playback.playlistIndex);
    opts.suppressEventsUntil.current = ts + 900;
    opts.lastSeekAtRef.current = ts;
    p.loadVideoById?.({ videoId: source.playlist[playback.playlistIndex], startSeconds: Math.max(0, target) });
    return;
  }

  const pos = Number(p.getCurrentTime()) || 0;
  const dur = Number(p.getDuration?.()) || duration;
  opts.setCurrentPos(pos);
  if (dur > 0) opts.setDuration(dur);

  if (source.playlist && source.playlist.length > 1 && dur > 3 && pos >= dur - 0.35 &&
    opts.currentPlaylistIdxRef.current + 1 < source.playlist.length) {
    opts.jumpToPlaylistIndex(opts.currentPlaylistIdxRef.current + 1, true);
    return;
  }

  const state = p.getPlayerState?.();
  if (state === 3) return;
  const shouldPlay = playback.playing;
  const driftThreshold = shouldPlay ? 3.0 : 1.5;
  if (Math.abs(target - pos) > driftThreshold && ts - opts.lastSeekAtRef.current > 3500) {
    opts.suppressEventsUntil.current = ts + 1000;
    opts.lastSeekAtRef.current = ts;
    p.seekTo(target, true);
  }
  if (shouldPlay && state !== 1 && state !== 3 && ts - w.playAt > 1200) {
    w.playAt = ts;
    opts.suppressEventsUntil.current = ts + 1000; p.playVideo?.();
  } else if (!shouldPlay && state === 1 && ts - w.pauseAt > 900) {
    w.pauseAt = ts;
    opts.suppressEventsUntil.current = ts + 1000; p.pauseVideo?.();
  }

  if (shouldPlay && (state === -1 || state === 5)) {
    if (!w.stuckAt) w.stuckAt = ts;
    else if (ts - w.stuckAt > 4500 && ts - w.recoverAt > 6000) {
      w.recoverAt = ts; w.stuckAt = 0;
      const vid = source.playlist?.[opts.currentPlaylistIdxRef.current] || source.id;
      if (vid && p.loadVideoById) p.loadVideoById({ videoId: vid, startSeconds: Math.max(0, target) });
    }
  } else {
    w.stuckAt = 0;
  }
}
