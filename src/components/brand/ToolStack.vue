<template>
  <svg viewBox="0 0 520 340" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="stack-top" x2=".95" y2=".95">
        <stop stop-color="#79c4ff"/><stop offset=".48" stop-color="#397fff"/><stop offset="1" stop-color="#1649d8"/>
      </linearGradient>
      <linearGradient id="stack-side">
        <stop stop-color="#387cf9"/><stop offset=".5" stop-color="#1b50e5"/><stop offset=".51" stop-color="#1039b7"/><stop offset="1" stop-color="#2769fb"/>
      </linearGradient>
      <linearGradient id="stack-glass" x2=".95" y2=".7">
        <stop stop-color="#f9ffff"/><stop offset="1" stop-color="#a7d4ff"/>
      </linearGradient>
      <path id="stack-plate" d="M-119 -9 -17 -62 Q0 -71 17 -62 L119 -9 Q136 0 119 9 L17 62 Q0 71 -17 62 L-119 9 Q-136 0 -119 -9Z"/>
      <path id="stack-edge" d="M-127.5 0V17Q-128 22 -119 26L-17 79Q0 88 17 79L119 26Q128 22 127.5 17V0Z"/>
      <g id="stack-key">
        <rect x="-33" y="-27" width="66" height="65" rx="16" fill="#3771de" opacity=".12"/>
        <rect x="-33" y="-31" width="66" height="65" rx="16" fill="#bfd6fc"/>
        <rect x="-33" y="-33" width="66" height="63" rx="16" fill="#fff" stroke="#d7e7ff"/>
      </g>
    </defs>
    <g stroke-linejoin="round" stroke-linecap="round">
      <g stroke="#569dff" stroke-width="1.5" stroke-dasharray="4 6">
        <path d="m72 100 175-85 185 95v125l-175 91L73 237Z"/>
        <path d="M22 186h61l96-48m166 4 104-54h43m-153 94 88 46 63-33M152 196l-85 43H21"/>
      </g>
      <g fill="#659dff"><circle cx="22" cy="186" r="4"/><circle cx="492" cy="88" r="4"/><circle cx="247" cy="15" r="4"/><circle cx="257" cy="326" r="4"/><circle cx="67" cy="239" r="4"/></g>
      <g transform="translate(254 219)">
        <use href="#stack-plate" y="24" fill="#326ef4" opacity=".12"/>
        <use href="#stack-edge" fill="#83b6fb"/>
        <use href="#stack-plate" fill="url(#stack-glass)" stroke="#fff" stroke-width="2"/>
        <use href="#stack-plate" transform="scale(.83)" stroke="#5294eb" stroke-dasharray="4 4"/>
        <g transform="translate(0 -46)">
          <use href="#stack-edge" fill="#60b6fc"/>
          <use href="#stack-plate" fill="url(#stack-glass)" stroke="#fff" stroke-width="2"/>
          <use href="#stack-plate" transform="scale(.79)" fill="#5a98fb" opacity=".4"/>
          <path stroke="#fff" stroke-width="4" d="m-101 27 20 10m9 5 4 2"/>
        </g>
        <g transform="translate(0 -95)">
          <use href="#stack-edge" fill="url(#stack-side)"/>
          <use href="#stack-plate" fill="url(#stack-top)" stroke="#96d9ff" stroke-width="2"/>
          <use href="#stack-plate" transform="scale(.93)" stroke="#c8e7ff" opacity=".45"/>
          <g transform="matrix(1 .525 -1 .525 0 0)" fill="#fff">
            <path d="M-23-32h-8a4 4 0 0 0-4 4v56a4 4 0 0 0 4 4h8m46 0h8a4 4 0 0 0 4-4v-56a4 4 0 0 0-4-4h-8" fill="none" stroke="#fff" stroke-width="6"/>
            <rect x="-18" y="-19" width="15" height="16" rx="3"/><rect x="3" y="-19" width="15" height="16" rx="3" fill="var(--brand-cyan)"/>
            <rect x="-18" y="3" width="15" height="16" rx="3"/><rect x="3" y="3" width="15" height="16" rx="3"/>
          </g>
        </g>
      </g>
      <g stroke-width="3.5">
        <g transform="translate(77 105) rotate(-10)"><use href="#stack-key"/><path stroke="#245cea" d="m-11-10-9 9 9 9m22-18 9 9-9 9M5-16-5 14"/></g>
        <g transform="translate(427 218) rotate(10)"><use href="#stack-key"/><g stroke="#007f9a"><rect x="-17" y="-16" width="34" height="29" rx="5"/><path d="m-16 6 9-9 10 9 6-6 8 7"/><circle cx="7" cy="-8" r="2"/></g></g>
        <g transform="translate(406 65) rotate(8) scale(.82)"><use href="#stack-key"/><path stroke="#6553d8" d="M-13-19H4l10 10v26h-27ZM3-18v10h10M-6 0H6M-6 8h8"/></g>
      </g>
      <path stroke="#367aff" stroke-width="3" d="M110 255v16m-8-8h16M339 37v12m-6-6h12M468 145v12m-6-6h12"/>
    </g>
  </svg>
</template>
