import { useId } from 'react';
import { useSite } from '../context/SiteContext';
import { cx } from '../utils/format';

/**
 * Zen — CENIZAS's AI assistant. An original illustration: a human figure in a tailored tech jacket
 * with an eagle-inspired head (crest feathers, hooked beak, keen amber eyes) and a glowing core.
 * If approved artwork is uploaded in Admin → Website Settings (zenImageUrl), that is shown instead.
 */
export default function ZenCharacter({ className, variant = 'full', animated = true, title = 'Zen, the CENIZAS AI assistant' }) {
  const { settings } = useSite();
  const uid = useId().replace(/:/g, '');
  const id = (n) => `${n}-${uid}`;

  if (settings?.zenImageUrl) {
    return <img src={settings.zenImageUrl} alt={title} className={cx('object-contain', className)} loading="lazy" />;
  }
  // Realistic Zen: eagle head, rust shirt, wings spread (public/zen/*.webp).
  if (variant === 'head') {
    return <img src="/zen/zen-head.webp" alt={title} width="324" height="324" className={cx('rounded-full object-cover', className)} loading="lazy" decoding="async" />;
  }
  if (variant === 'wings') {
    return <img src="/zen/zen-realistic.webp" alt={title} width="3438" height="724" className={cx('object-contain', className)} fetchPriority="high" decoding="async" />;
  }

  const head = variant === 'head';
  return (
    <svg
      viewBox={head ? '86 58 228 248' : '0 0 400 500'}
      className={cx(animated && 'zen-anim', className)}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <defs>
        <radialGradient id={id('halo')} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#FF6A00" stopOpacity=".55" />
          <stop offset="60%" stopColor="#FF6A00" stopOpacity=".08" />
          <stop offset="100%" stopColor="#FF6A00" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('head')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="70%" stopColor="#EDE4DA" />
          <stop offset="100%" stopColor="#CDBFB0" />
        </linearGradient>
        <linearGradient id={id('shade')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B9A894" stopOpacity=".55" />
          <stop offset="45%" stopColor="#B9A894" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('beak')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFC46B" />
          <stop offset="55%" stopColor="#FF8A36" />
          <stop offset="100%" stopColor="#D9560A" />
        </linearGradient>
        <linearGradient id={id('suit')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A241E" />
          <stop offset="100%" stopColor="#0E0C0A" />
        </linearGradient>
        <linearGradient id={id('mantle')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D2A274" />
          <stop offset="100%" stopColor="#8A5530" />
        </linearGradient>
        <radialGradient id={id('iris')} cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#FFE0A8" />
          <stop offset="45%" stopColor="#FF8A36" />
          <stop offset="100%" stopColor="#B84300" />
        </radialGradient>
        <radialGradient id={id('core')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF1E0" />
          <stop offset="35%" stopColor="#FF8A36" />
          <stop offset="100%" stopColor="#FF6A00" stopOpacity="0" />
        </radialGradient>
        <filter id={id('glow')} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Halo + orbit */}
      <circle cx="200" cy="190" r="170" fill={`url(#${id('halo')})`} />
      <g className="zen-orbit" style={{ transformOrigin: '200px 190px' }}>
        <ellipse cx="200" cy="190" rx="150" ry="150" fill="none" stroke="#FF8A36" strokeOpacity=".25" strokeDasharray="2 8" />
        <circle cx="350" cy="190" r="3.5" fill="#FF8A36" filter={`url(#${id('glow')})`} />
      </g>

      {/* Body */}
      {!head && (
        <g>
          <path d="M60 500 C60 405 110 352 200 345 C290 352 340 405 340 500 Z" fill={`url(#${id('suit')})`} />
          {/* Lapels */}
          <path d="M200 352 L160 360 C150 400 170 440 200 470 Z" fill="#1A1612" />
          <path d="M200 352 L240 360 C250 400 230 440 200 470 Z" fill="#1A1612" />
          {/* Accent seams */}
          <path d="M160 360 C150 400 170 440 200 470 C230 440 250 400 240 360" fill="none" stroke="#FF6A00" strokeWidth="2" strokeOpacity=".9" />
          <path d="M95 430 C120 420 135 440 140 500" fill="none" stroke="#FF8A36" strokeOpacity=".35" strokeWidth="1.5" />
          <path d="M305 430 C280 420 265 440 260 500" fill="none" stroke="#FF8A36" strokeOpacity=".35" strokeWidth="1.5" />
          {/* Core */}
          <circle cx="200" cy="410" r="26" fill={`url(#${id('core')})`} className="zen-core" />
          <path d="M200 398 l10 12 -10 12 -10 -12 Z" fill="#FFF6EC" filter={`url(#${id('glow')})`} />
        </g>
      )}

      {/* Feather ruff / neck */}
      <path
        d="M132 296 C150 284 176 280 200 280 C224 280 250 284 268 296 C266 318 258 338 246 354 L236 342 L228 362 L218 346 L208 368 L200 350 L192 368 L182 346 L172 362 L164 342 L154 354 C142 338 134 318 132 296 Z"
        fill={`url(#${id('mantle')})`}
      />
      <path d="M150 300 C170 292 230 292 250 300" stroke="#B07A4A" strokeWidth="2" fill="none" opacity=".5" />

      {/* Head */}
      <g className="zen-head" style={{ transformOrigin: '200px 300px' }}>
        {/* Swept-back feather tufts */}
        <path d="M146 128 C126 112 108 104 92 106 C108 116 118 126 124 140 C112 136 100 138 90 146 C108 150 122 158 134 172 Z" fill="#E4D8CA" />
        <path d="M254 128 C274 112 292 104 308 106 C292 116 282 126 276 140 C288 136 300 138 310 146 C292 150 278 158 266 172 Z" fill="#E4D8CA" />
        <path d="M176 96 C182 78 194 68 206 64 C202 76 204 86 210 94 Z" fill="#EFE6DB" />
        {/* Skull */}
        <path d="M128 168 C122 116 158 88 200 88 C242 88 278 116 272 168 C270 204 262 238 246 264 C232 286 216 298 200 298 C184 298 168 286 154 264 C138 238 130 204 128 168 Z" fill={`url(#${id('head')})`} />
        <path d="M128 168 C122 116 158 88 200 88 C242 88 278 116 272 168 C270 204 262 238 246 264 C232 286 216 298 200 298 C184 298 168 286 154 264 C138 238 130 204 128 168 Z" fill={`url(#${id('shade')})`} />
        {/* Cheek feathering */}
        <path d="M144 226 C154 244 166 254 178 258 M148 206 C158 222 168 230 178 234 M256 226 C246 244 234 254 222 258 M252 206 C242 222 232 230 222 234" stroke="#BFAE9B" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".6" />

        {/* Tech circlet */}
        <path d="M138 146 C164 122 236 122 262 146" fill="none" stroke="#FF6A00" strokeWidth="3" strokeLinecap="round" filter={`url(#${id('glow')})`} />
        <circle cx="268" cy="182" r="9" fill="#15120F" stroke="#FF8A36" strokeWidth="2" />
        <circle cx="268" cy="182" r="3" fill="#FF8A36" className="zen-core" />

        {/* Eagle brow ridge — keen, focused gaze */}
        <path d="M142 172 C156 158 178 156 196 170 L200 176 L204 170 C222 156 244 158 258 172 C246 168 230 170 214 182 L200 190 L186 182 C170 170 154 168 142 172 Z" fill="#D8C9B8" />
        <path d="M146 170 C160 160 180 160 194 172 M254 170 C240 160 220 160 206 172" stroke="#3A2C20" strokeWidth="4.5" strokeLinecap="round" fill="none" />

        {/* Eyes */}
        <g className="zen-eyes" style={{ transformOrigin: '200px 190px' }}>
          <ellipse cx="170" cy="190" rx="14" ry="12" fill="#140F0B" />
          <circle cx="170" cy="190" r="10" fill={`url(#${id('iris')})`} />
          <circle cx="171" cy="190" r="4.6" fill="#0B0806" />
          <circle cx="166.5" cy="186" r="2.6" fill="#fff" />
          <ellipse cx="230" cy="190" rx="14" ry="12" fill="#140F0B" />
          <circle cx="230" cy="190" r="10" fill={`url(#${id('iris')})`} />
          <circle cx="229" cy="190" r="4.6" fill="#0B0806" />
          <circle cx="226.5" cy="186" r="2.6" fill="#fff" />
        </g>

        {/* Hooked beak with cere */}
        <path d="M178 204 C188 196 212 196 222 204 L224 214 L176 214 Z" fill="#FFC46B" />
        <path d="M172 212 C182 202 218 202 228 212 C240 228 238 254 222 274 C214 284 206 292 196 296 C192 288 194 280 200 274 C186 268 176 256 172 242 C168 230 168 220 172 212 Z" fill={`url(#${id('beak')})`} />
        <path d="M186 214 C186 211 188 210 190 211 M214 214 C214 211 212 210 210 211" stroke="#9A3A00" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M178 238 C186 254 198 262 214 262" stroke="#9A3A00" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity=".55" />
        <path d="M206 222 C214 232 218 246 214 260" stroke="#FFE2B0" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".45" />
      </g>

      <style>{`
        .zen-anim .zen-orbit { animation: zen-spin 18s linear infinite; }
        .zen-anim .zen-core { animation: zen-pulse 2.4s ease-in-out infinite; }
        .zen-anim .zen-eyes { animation: zen-blink 6s infinite; }
        .zen-anim .zen-head { animation: zen-tilt 8s ease-in-out infinite; }
        @keyframes zen-spin { to { transform: rotate(360deg); } }
        @keyframes zen-pulse { 0%,100% { opacity: .75; } 50% { opacity: 1; } }
        @keyframes zen-blink { 0%, 46%, 50%, 100% { transform: scaleY(1); } 48% { transform: scaleY(.1); } }
        @keyframes zen-tilt { 0%,100% { transform: rotate(0deg); } 30% { transform: rotate(-2.5deg); } 65% { transform: rotate(2deg); } }
        @media (prefers-reduced-motion: reduce) { .zen-anim * { animation: none !important; } }
      `}</style>
    </svg>
  );
}
