import { useState } from 'react';
import { Trees } from 'lucide-react';

interface ParkImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function ParkImage({ src, alt, fallbackTitle, className = '' }: ParkImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#EFF3EC] via-[#E1E9DD] to-[#D4E2CE] text-[#144A33] p-6 text-center ${className}`}
      >
        <Trees className="w-8 h-8 opacity-75" aria-hidden="true" />
        <span className="font-display text-sm font-semibold">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
