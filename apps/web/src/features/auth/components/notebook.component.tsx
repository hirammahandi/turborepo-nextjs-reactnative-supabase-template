import type { FC } from "react";

export const Notebook: FC = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 560 560"
    className="w-full text-ink"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2.5"
  >
    <defs>
      <pattern id="dot-grid" width="15" height="15" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.2" className="fill-primary/30" stroke="none" />
      </pattern>
      <pattern
        id="hatch"
        width="7"
        height="7"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(38)"
      >
        <path d="M0 0v7" className="stroke-primary" strokeWidth="2" />
      </pattern>
      <g id="loop">
        <circle r="6" className="fill-ink" />
        <path d="M0 0c17-42-4-51-12-22" strokeWidth="6" />
        <path d="M0-4q9-28 1-29" className="stroke-card" strokeWidth="1.5" />
      </g>
      <path id="box" d="M0 1l25-1 1 25-25 1z" />
      <path
        id="spark"
        d="M0-20Q1 0 15 0Q1 1 0 20Q-1 1-15 0Q-1-1 0-20Z"
        className="fill-primary stroke-primary"
      />
    </defs>
    <circle cx="281" cy="287" r="236" className="fill-wash" stroke="none" />
    <circle cx="281" cy="287" r="236" fill="url(#dot-grid)" stroke="none" />
    <g transform="rotate(-10 269 270)">
      <rect x="137" y="111" width="294" height="371" rx="16" fill="url(#hatch)" stroke="none" />
      <rect x="123" y="98" width="292" height="370" rx="13" className="fill-primary" />
      <rect x="116" y="92" width="292" height="366" rx="12" className="fill-card" />
      <rect x="109" y="85" width="292" height="366" rx="12" className="fill-card" />
      <path d="M110 145h290" className="stroke-primary/40" />
      <use href="#loop" x="143" y="106" />
      <use href="#loop" x="188" y="106" />
      <use href="#loop" x="233" y="106" />
      <use href="#loop" x="278" y="106" />
      <use href="#loop" x="323" y="106" />
      <use href="#loop" x="368" y="106" />
      <use href="#box" x="142" y="179" />
      <use href="#box" x="142" y="241" />
      <use href="#box" x="142" y="303" />
      <path d="M193 183h133m-133 62h109m-109 62h123" strokeWidth="5" />
      <path d="M193 201h84m-84 62h136m-136 62h76" className="stroke-border" />
      <path
        d="M149 188l9 10q10-17 25-28m-35 81 9 9q18-25 28-27"
        className="stroke-primary"
        strokeWidth="6"
      />
      <path
        d="M144 395c9-27 47-41 50-32s-68 55-38 53 79-62 66-40-44 55-2 31c69-39 4 14 61-7"
        className="stroke-primary"
        strokeWidth="4"
      />
    </g>
    <g transform="translate(302 407) rotate(38)">
      <path d="M-20-277q20-19 40 0v213h-40Z" className="fill-primary" />
      <path d="M12-281q8 4 8 9v207H9Z" fill="url(#hatch)" className="stroke-ink" />
      <path d="M-20-203h40v8h-40zM-20-71h40v11h-40z" className="fill-card" />
      <path d="M-9-263v43" className="stroke-card" strokeWidth="5" />
      <path d="M-16-60q3 12-4 22L0 0l20-38q-7-10-4-22Z" className="fill-card" />
      <path d="M0 0v-33m-9-16H9" />
      <circle cy="-32" r="3" className="fill-ink" />
    </g>
    <g className="stroke-primary" strokeWidth="4">
      <path d="M47 206l19 6m-12-35 18 15m2-34 12 19M453 401l19-7m-24 23 25 4" />
      <use href="#spark" x="439" y="93" />
      <use href="#spark" x="88" y="405" />
      <use href="#spark" transform="translate(475 116) scale(.55)" />
    </g>
  </svg>
);
