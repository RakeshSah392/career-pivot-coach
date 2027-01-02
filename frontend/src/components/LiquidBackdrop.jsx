import React from 'react';

/**
 * Pure presentational ambient Liquid Gradient backdrop with layered organic
 * wave ribbons and soft blurred orbs matching the cyan -> turquoise -> blue ->
 * violet -> purple -> magenta -> pink palette.
 * Zero state, zero interactivity (`pointer-events-none`, `aria-hidden`).
 */
export const LiquidBackdrop = ({ variant = 'app' }) => {
  const isHero = variant === 'public';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Floating ambient blurred gradient orbs */}
      <div
        className={`liquid-orb ${
          isHero ? '-top-32 -left-24 w-[36rem] h-[36rem]' : '-top-28 left-[18%] w-[28rem] h-[28rem]'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(0,229,229,0.28) 0%, rgba(38,155,255,0.16) 52%, transparent 74%)',
        }}
      />
      <div
        className={`liquid-orb ${
          isHero ? 'top-[8%] -right-28 w-[34rem] h-[34rem]' : 'top-[22%] -right-24 w-[26rem] h-[26rem]'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(163,60,242,0.26) 0%, rgba(224,0,232,0.15) 50%, transparent 74%)',
          animationDelay: '-6s',
        }}
      />
      <div
        className={`liquid-orb ${
          isHero ? 'bottom-[-10rem] left-[28%] w-[38rem] h-[38rem]' : '-bottom-32 left-[35%] w-[30rem] h-[30rem]'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(240,0,200,0.18) 0%, rgba(121,88,245,0.16) 48%, transparent 75%)',
          animationDelay: '-12s',
        }}
      />

      {/* Organic flowing SVG wave ribbons */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-[0.22] dark:opacity-[0.28]"
      >
        <defs>
          <linearGradient id="lgWaveCyanViolet" x1="0%" y1="0%" x2="100%" y2="40%">
            <stop offset="0%" stopColor="#00E5E5" />
            <stop offset="28%" stopColor="#269BFF" />
            <stop offset="56%" stopColor="#7958F5" />
            <stop offset="82%" stopColor="#A33CF2" />
            <stop offset="100%" stopColor="#F000C8" />
          </linearGradient>
          <linearGradient id="lgWaveTurquoisePink" x1="100%" y1="10%" x2="0%" y2="90%">
            <stop offset="0%" stopColor="#E000E8" />
            <stop offset="35%" stopColor="#A33CF2" />
            <stop offset="68%" stopColor="#477CFF" />
            <stop offset="100%" stopColor="#00D9D5" />
          </linearGradient>
        </defs>

        <path
          d="M-80,190 C220,90 420,360 760,240 C1060,130 1240,320 1540,180 L1540,300 C1230,430 1050,240 750,350 C410,470 210,210 -80,310 Z"
          fill="url(#lgWaveCyanViolet)"
          className="liquid-wave-slow"
        />
        <path
          d="M-80,680 C240,560 480,820 820,660 C1120,520 1290,710 1540,600 L1540,740 C1280,830 1110,650 810,780 C470,920 230,680 -80,790 Z"
          fill="url(#lgWaveTurquoisePink)"
          opacity="0.55"
          className="liquid-wave-reverse"
        />
      </svg>
    </div>
  );
};
