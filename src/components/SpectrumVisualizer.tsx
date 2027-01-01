import { useEffect, useRef } from 'react';

interface SpectrumVisualizerProps {
  analyserRef: { current: AnalyserNode | null };
  isPlaying: boolean;
  width?: number;
  height?: number;
  bars?: number;
}

export function SpectrumVisualizer({
  analyserRef,
  isPlaying,
  width = 160,
  height = 38,
  bars = 20,
}: SpectrumVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const peaksRef = useRef<number[]>(Array.from({ length: bars }, () => 0));
  const peakHoldRef = useRef<number[]>(Array.from({ length: bars }, () => 0));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const peaks = peaksRef.current;
    const holds = peakHoldRef.current;
    let rafId = 0;

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      const gap = 2;
      const barWidth = Math.max(2, Math.floor((width - gap * (bars - 1)) / bars));
      const totalWidth = barWidth * bars + gap * (bars - 1);
      const offsetX = Math.floor((width - totalWidth) / 2);
      const segHeight = 2;
      const segGap = 1;
      const maxSegments = Math.floor(height / (segHeight + segGap));

      let freqData: Uint8Array<ArrayBuffer> | null = null;
      const analyser = analyserRef.current;
      if (isPlaying && analyser) {
        freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        analyser.getByteFrequencyData(freqData);
      }

      const t = now * 0.004;

      for (let i = 0; i < bars; i += 1) {
        let level = 0;
        if (freqData) {
          const startRatio = Math.pow(i / bars, 1.45);
          const endRatio = Math.pow((i + 1) / bars, 1.45);
          const start = Math.floor(startRatio * (freqData.length * 0.72));
          const end = Math.max(start + 1, Math.floor(endRatio * (freqData.length * 0.72)));
          let sum = 0;
          for (let j = start; j < end; j += 1) {
            sum += freqData[j];
          }
          level = sum / (end - start) / 255;
        } else if (isPlaying) {
          // Smooth active fallback for cross-origin Firebase Storage streams
          // where Web Audio AnalyserNode is bypassed to preserve clear audio playback.
          const bassBias = 1 - (i / bars) * 0.42;
          const wave =
            0.46 +
            0.28 * Math.sin(t * 2.1 + i * 0.55) +
            0.18 * Math.sin(t * 3.7 - i * 0.92);
          level = Math.max(0.08, Math.min(0.96, wave * bassBias));
        } else {
          level = 0.04;
        }

        const activeSegments = Math.max(1, Math.round(level * maxSegments));

        if (activeSegments >= peaks[i]) {
          peaks[i] = activeSegments;
          holds[i] = 18;
        } else if (holds[i] > 0) {
          holds[i] -= 1;
        } else {
          peaks[i] = Math.max(1, peaks[i] - 0.35);
        }

        const x = offsetX + i * (barWidth + gap);

        for (let s = 0; s < activeSegments; s += 1) {
          const y = height - (s + 1) * (segHeight + segGap) + segGap;
          const ratio = s / Math.max(1, maxSegments - 1);
          if (ratio > 0.78) {
            ctx.fillStyle = '#e63946';
          } else if (ratio > 0.5) {
            ctx.fillStyle = '#e5b832';
          } else {
            ctx.fillStyle = isPlaying ? '#49d85b' : '#254a2b';
          }
          ctx.fillRect(x, y, barWidth, segHeight);
        }

        if (isPlaying && peaks[i] > 1) {
          const capIdx = Math.min(maxSegments - 1, Math.floor(peaks[i]));
          const capY = height - (capIdx + 1) * (segHeight + segGap) + segGap;
          ctx.fillStyle = '#d7e2ec';
          ctx.fillRect(x, capY, barWidth, 1);
        }
      }

      if (isPlaying) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(performance.now());

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [analyserRef, isPlaying, width, height, bars]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      aria-hidden="true"
      className="block shrink-0"
    />
  );
}
