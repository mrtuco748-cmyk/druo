// Manejo de colisiones de negociación y señalización SDP/ICE
import { AUDIO_PRESETS, AudioPresetId } from '../quality';
import { PeerCallState } from './peerState';
import { mungeOpusSdp } from './sdpUtils';

export interface SignalingContext {
  pc: RTCPeerConnection;
  st: PeerCallState;
  polite: boolean;
  audioPreset: AudioPresetId;
  sendSignal: (d: any) => void;
  attachLocalTracks: () => Promise<void>;
}

export async function processSignalData(ctx: SignalingContext, data: any): Promise<void> {
  const { pc, st } = ctx;
  if (data.sdp) {
    await ctx.attachLocalTracks();
    const description = data.sdp as RTCSessionDescriptionInit;
    if (description.type === 'answer' && pc.signalingState !== 'have-local-offer') return;

    const readyForOffer = !st.makingOffer && (pc.signalingState === 'stable' || st.isSettingRemoteAnswerPending);
    const offerCollision = description.type === 'offer' && !readyForOffer;

    st.ignoreOffer = !ctx.polite && offerCollision;
    if (st.ignoreOffer) return;

    st.isSettingRemoteAnswerPending = description.type === 'answer';
    try {
      await pc.setRemoteDescription(description);
    } finally {
      st.isSettingRemoteAnswerPending = false;
    }

    while (st.pendingCandidates.length) {
      const c = st.pendingCandidates.shift()!;
      try { await pc.addIceCandidate(c); } catch {}
    }

    if (description.type === 'offer') {
      const answer = await pc.createAnswer();
      const opusBps = (AUDIO_PRESETS[ctx.audioPreset] || AUDIO_PRESETS.voice).maxBitrate;
      await pc.setLocalDescription({
        type: 'answer',
        sdp: mungeOpusSdp(answer.sdp || '', opusBps),
      });
      ctx.sendSignal({ sdp: pc.localDescription });
    }
  } else if (data.candidate) {
    try {
      if (pc.remoteDescription && pc.remoteDescription.type) {
        await pc.addIceCandidate(data.candidate);
      } else {
        st.pendingCandidates.push(data.candidate);
      }
    } catch (e) {
      if (!st.ignoreOffer) console.warn('[rtc] candidate err', e);
    }
  }
}
