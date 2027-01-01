let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!sharedCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      sharedCtx = new Ctor();
    }
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume();
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

export function playSoftChime(notes: number[], durationSec = 0.16, type: OscillatorType = 'sine') {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  notes.forEach((freq, idx) => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + idx * (durationSec * 0.65));

      gain.gain.setValueAtTime(0.0001, now + idx * (durationSec * 0.65));
      gain.gain.exponentialRampToValueAtTime(0.06, now + idx * (durationSec * 0.65) + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (idx + 1) * durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * (durationSec * 0.65));
      osc.stop(now + (idx + 1) * durationSec + 0.03);
    } catch {
      // Ignore audio scheduling errors in restricted contexts
    }
  });
}

export function playPurrMeow() {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(490, now + 0.24);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  } catch {
    // Ignore
  }
}

export function playRobotBeep(baseFreq = 540) {
  playSoftChime([baseFreq, baseFreq * 1.25, baseFreq * 1.5], 0.09, 'square');
}

export function playGentlePop() {
  playSoftChime([420, 620], 0.09, 'sine');
}
