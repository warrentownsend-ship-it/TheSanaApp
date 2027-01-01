import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeCanvasProps {
  value: string;
  size?: number;
}

export function QrCodeCanvas({ value, size = 168 }: QrCodeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const canvas = canvasRef.current;
    if (!canvas || !value) return;

    QRCode.toCanvas(
      canvas,
      value,
      {
        width: size,
        margin: 1,
        color: {
          dark: '#0F172A',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'M',
      },
      (err) => {
        if (!active) return;
        if (err) {
          setError('URL exceeds QR capacity');
        } else {
          setError(null);
        }
      },
    );

    return () => {
      active = false;
    };
  }, [value, size]);

  if (error) {
    return (
      <div
        style={{ width: size, height: size }}
        className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-4 text-center"
      >
        <p className="text-xs font-medium text-slate-700">{error}</p>
        <p className="mt-1 text-xs text-slate-500">Shorten note text or switch to Base Cloud URL.</p>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      aria-label={`QR code for ${value}`}
      className="block rounded-lg border border-slate-200 bg-white p-2"
    />
  );
}
