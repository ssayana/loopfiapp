import React from 'react';

interface LoopFILogoProps {
  variant?: 'color' | 'white';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Renders the EXACT official LoopFI logo artwork (362x149) from loopfi.vc:
 * - On blue/dark backgrounds (variant="white"): renders /loopfi-logo-white.png directly.
 * - On white/light backgrounds (variant="color"): CSS-masks the same official PNG in #1A82F7
 *   so the exact wordmark, up-right rocket, and split caption match 100% pixel-for-pixel.
 */
export function LoopFILogo({ variant = 'color', size = 'md' }: LoopFILogoProps) {
  const dimensions = {
    sm: { width: 102, height: 42 },
    md: { width: 146, height: 60 },
    lg: { width: 290, height: 119 }
  };
  const { width, height } = dimensions[size];

  if (variant === 'white') {
    return (
      <img
        src="/loopfi-logo-white.png"
        alt="LoopFI — Unite. Invest. Succeed."
        width={width}
        height={height}
        className="block object-contain select-none"
      />
    );
  }

  return (
    <span
      role="img"
      aria-label="LoopFI — Unite. Invest. Succeed."
      className="inline-block select-none"
      style={{
        width,
        height,
        backgroundColor: '#1A82F7',
        WebkitMaskImage: 'url(/loopfi-logo-white.png)',
        maskImage: 'url(/loopfi-logo-white.png)',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center'
      }}
    />
  );
}
