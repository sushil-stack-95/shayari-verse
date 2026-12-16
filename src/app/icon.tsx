import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '8px',
          background: 'linear-gradient(135deg, #4f46e5 0%, #e11d48 55%, #f59e0b 100%)',
          color: '#ffffff',
          fontSize: '20px',
          fontWeight: 800,
          fontFamily: 'sans-serif',
        }}
      >
        V
      </div>
    ),
    { ...size }
  );
}
