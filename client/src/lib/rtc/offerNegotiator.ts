// Creación y negociación de ofertas SDP con restart y reintentos
import { AUDIO_PRESETS, AudioPresetId } from '../quality';
import { PeerCallState } from './peerState';
import { mungeOpusSdp } from './sdpUtils';

export interface NegotiateContext {
  st: PeerCallState;
  audioPreset: AudioPresetId;
  sendSignal: (d: any) => void;
  attachLocalTracks: () => Promise<void>;
}

export async function executeNegotiate(ctx: NegotiateContext, iceRestart = false): Promise<void> {
  const { st } = ctx;
  const pc = st.pc;
  if (!pc || !st.remotePeerId) return;
  if (st.makingOffer || pc.signalingState !== 'stable') {
    st.pendingNegotiate = true;
    if (iceRestart) st.pendingIceRestart = true;
    return;
  }

  try {
    st.makingOffer = true;
    st.pendingNegotiate = false;
    const doRestart = iceRestart || st.pendingIceRestart;
    st.pendingIceRestart = false;

    await ctx.attachLocalTracks();
    if (pc.signalingState !== 'stable') { st.pendingNegotiate = true; return; }

    const offer = await pc.createOffer(doRestart ? { iceRestart: true } : undefined);
    if (pc.signalingState !== 'stable') { st.pendingNegotiate = true; return; }

    const opusBps = (AUDIO_PRESETS[ctx.audioPreset] || AUDIO_PRESETS.voice).maxBitrate;
    await pc.setLocalDescription({
      type: 'offer',
      sdp: mungeOpusSdp(offer.sdp || '', opusBps),
    });
    ctx.sendSignal({ sdp: pc.localDescription });
  } catch (e) {
    console.warn('[rtc] negotiate err', e);
  } finally {
    st.makingOffer = false;
    if (st.pendingNegotiate && pc.signalingState === 'stable') {
      const restart = st.pendingIceRestart;
      st.pendingNegotiate = false;
      st.pendingIceRestart = false;
      queueMicrotask(() => executeNegotiate(ctx, restart));
    }
  }
}
