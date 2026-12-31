import React from 'react';

interface LoopFILogoProps {
  variant?: 'color' | 'white';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Official LoopFI wordmark styled after the brand deck:
 * bold "LoopFI" with the launching rocket inside the second "o"
 * and tagline "UNITE. INVEST. SUCCEED."
 */
export function LoopFILogo({
  variant = 'color',
  showTagline = true,
  size = 'md'
}: LoopFILogoProps) {
  const fill = variant === 'white' ? '#FFFFFF' : '#1A82F7';
  const rocketFill = variant === 'white' ? '#1A82F7' : '#FFFFFF';
  const heights = { sm: 30, md: 42, lg: 76 };
  const h = heights[size];

  return (
    <span className="inline-flex flex-col items-start select-none leading-none">
      <svg
        height={h}
        viewBox="0 0 265 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="LoopFI"
      >
        {/* L */}
        <path d="M6 6H19V44H42V55H6V6Z" fill={fill} />
        {/* first o */}
        <circle cx="66" cy="36" r="19" fill={fill} />
        <circle cx="66" cy="36" r="8.5" fill={rocketFill} />
        {/* second o with rocket launching up-right */}
        <circle cx="110" cy="36" r="19" fill={fill} />
        <g transform="translate(99,24) rotate(38 11 12)">
          <path
            d="M11 1C15.5 5 17 11 17 17H5C5 11 6.5 5 11 1Z"
            fill={rocketFill}
          />
          <circle cx="11" cy="11" r="2.1" fill={fill} />
          <path d="M5 13L1 18H5V13Z" fill={rocketFill} />
          <path d="M17 13L21 18H17V13Z" fill={rocketFill} />
          <path d="M8.5 18L11 24L13.5 18H8.5Z" fill={rocketFill} />
        </g>
        {/* p */}
        <path d="M136 17H148V22C151 18.5 155 16.5 160 16.5C170 16.5 177.5 24.5 177.5 36C177.5 47.5 170 55.5 160 55.5C155.5 55.5 151.5 53.5 148.5 50V66H136V17ZM157 26.5C151.8 26.5 148.2 30.5 148.2 36C148.2 41.5 151.8 45.5 157 45.5C162.2 45.5 165.8 41.5 165.8 36C165.8 30.5 162.2 26.5 157 26.5Z" fill={fill} />
        {/* F */}
        <path d="M186 6H226V17H199V26H221V37H199V55H186V6Z" fill={fill} />
        {/* I */}
        <path d="M234 6H247V55H234V6Z" fill={fill} />
      </svg>
      {showTagline && (
        <span
          className={`font-bold tracking-wider uppercase ${
            size === 'lg' ? 'text-xs mt-1' : 'text-[9px] mt-0.5'
          } ${variant === 'white' ? 'text-white/95' : 'text-[#0B5EC7]'}`}
        >
          UNITE. INVEST. SUCCEED.
        </span>
      )}
    </span>
  );
}
