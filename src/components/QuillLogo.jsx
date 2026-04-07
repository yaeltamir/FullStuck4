import React from 'react';
import '../styles/QuillLogo.css';

// The beautiful feather SVG extracted from the provided HTML
export function FeatherSVG({ size = 120, animate = true }) {
  return (
    <svg
      width={size} height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={animate ? 'quill-feather-bob' : ''}
      style={{ filter: 'drop-shadow(0 4px 12px rgba(160,120,80,0.25))' }}
    >
      <defs>
        <linearGradient id="featherGradBig" x1="90" y1="8" x2="14" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#f0e4c8" />
          <stop offset="30%"  stopColor="#d4b888" />
          <stop offset="60%"  stopColor="#c9a96e" />
          <stop offset="100%" stopColor="#a07850" />
        </linearGradient>
      </defs>

      {/* Main feather body */}
      <path d="M 90 8 C 78 16, 58 36, 42 56 C 30 72, 20 90, 14 108 L 18 112 C 28 100, 42 80, 56 62 C 68 46, 80 28, 90 8 Z"
        fill="url(#featherGradBig)" stroke="#b8956a" strokeWidth="0.6" />

      {/* Central spine */}
      <path d="M 90 8 C 66 34, 38 72, 14 108"
        fill="none" stroke="#a07850" strokeWidth="2" strokeLinecap="round" />

      {/* Left barbs */}
      <path d="M 78 18 C 68 22, 56 18, 44 26" fill="none" stroke="#d4b888" strokeWidth="0.7" opacity="0.5" />
      <path d="M 72 28 C 62 32, 50 28, 38 36" fill="none" stroke="#d4b888" strokeWidth="0.7" opacity="0.5" />
      <path d="M 66 38 C 56 42, 46 38, 34 46" fill="none" stroke="#d4b888" strokeWidth="0.7" opacity="0.5" />
      <path d="M 60 48 C 50 52, 42 48, 30 56" fill="none" stroke="#d4b888" strokeWidth="0.7" opacity="0.5" />
      <path d="M 54 58 C 44 62, 38 58, 26 66" fill="none" stroke="#d4b888" strokeWidth="0.7" opacity="0.5" />
      <path d="M 48 68 C 38 72, 34 68, 22 76" fill="none" stroke="#d4b888" strokeWidth="0.7" opacity="0.5" />

      {/* Right barbs */}
      <path d="M 84 14 C 88 24, 84 32, 72 38" fill="none" stroke="#d4b888" strokeWidth="0.7" opacity="0.5" />
      <path d="M 78 24 C 82 34, 78 42, 66 48" fill="none" stroke="#d4b888" strokeWidth="0.7" opacity="0.5" />
      <path d="M 72 34 C 76 44, 72 52, 60 58" fill="none" stroke="#d4b888" strokeWidth="0.7" opacity="0.5" />
      <path d="M 66 44 C 70 54, 66 62, 54 68" fill="none" stroke="#d4b888" strokeWidth="0.7" opacity="0.5" />

      {/* Quill tip */}
      <path d="M 14 108 L 8 120 L 18 112 Z" fill="#c9a96e" stroke="#a07850" strokeWidth="0.8" />

      {/* Ink dot — pulsing */}
      <circle cx="8" cy="120" r="2" fill="#d4654a" opacity="0.9">
        <animate attributeName="r"       values="2;3.5;2"   dur="2.5s" begin="0.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}

// Full branded logo: feather + "Quill" text with gradient + underline trail
export function QuillLogoFull({ featherSize = 80, textSize = 72 }) {
  return (
    <div className="quill-logo-full">
      {/* Feather with fly-in animation */}
      <div className="quill-logo-feather-wrap">
        <FeatherSVG size={featherSize} animate />
      </div>

      {/* Gradient "Quill" title */}
      <h1
        className="quill-logo-title"
        style={{
          fontSize: textSize + 'px',
          background: 'linear-gradient(135deg, #2c2c3a 0%, #c9a96e 60%, #d4654a 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        Quill
      </h1>

      {/* Decorative underline trail SVG */}
      <svg className="quill-logo-trail" viewBox="0 0 200 12" preserveAspectRatio="none">
        <path
          d="M 10 6 Q 50 2, 100 6 T 190 6"
          fill="none" stroke="#c9a96e" strokeWidth="1.5"
          strokeLinecap="round" opacity="0.6"
          strokeDasharray="400" strokeDashoffset="400"
          className="quill-trail-draw"
        />
      </svg>
    </div>
  );
}

// Small inline logo for the header bar
export function QuillLogoInline() {
  return (
    <div className="quill-logo-inline">
      <FeatherSVG size={28} animate={false} />
      <span className="quill-logo-inline-text">Quill</span>
    </div>
  );
}
