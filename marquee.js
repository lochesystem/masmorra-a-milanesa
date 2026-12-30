// The title illustration uses a 960 × 540 artboard. The sign pivots at
// the chains, and the tomato's jump meets its lower edge at frame 42%.
function menuStage() {
  const spark = (x, y, size, delay) =>
    `<g transform="translate(${x} ${y}) scale(${size})"><path class="twinkle" style="animation-delay:${delay}s" fill="#fff9cc" d="M0-23 Q1-2 16 0 Q1 2 0 23 Q-1 2-16 0 Q-1-2 0-23"/></g>`;
  const fire = (x, y, s, i) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g class="firefly" style="animation-delay:-${i * 0.37}s"><path fill="#ffac22" d="M-6 1Q-10-6 1-22Q0-16 5-11Q11 0 1 1Z"/><path fill="#fffaca" d="M-4 1Q-6-4 1-14Q8-1 2 1Z"/></g></g>`;
  return `<svg class="playhouse" viewBox="0 0 960 540" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <clipPath id="hanging"><path d="M288 40L317 40L317 48Q342 53 364 40Q381 24 419 32C450-5 507-5 537 32Q571 24 592 43Q610 52 633 48L633 40H661Q691 34 695 53Q698 68 730 66C762 65 774 98 758 108L760 118C798 99 811 189 776 172Q781 226 750 231Q745 242 733 237Q716 230 706 263Q696 288 663 282Q639 275 615 291C600 308 592 277 568 302Q545 321 505 315Q472 332 437 315Q386 322 372 299Q357 280 330 298Q315 310 288 287Q277 280 252 284Q213 277 226 245L212 237Q178 233 183 176C151 177 162 97 196 118L196 110C177 96 198 64 235 66Q257 66 260 51Q265 36 288 40Z"/></clipPath>
 <clipPath id="skillet"><ellipse cx="49" cy="323" rx="42" ry="58" transform="rotate(-31 49 323)"/></clipPath>
 <linearGradient id="steel"><stop stop-color="white" stop-opacity="0"/><stop offset=".5" stop-color="#fffddd"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
 <radialGradient id="skin" cx="34%" cy="30%" r="69%"><stop stop-color="#ffb12c"/><stop offset=".5" stop-color="#ff5321"/><stop offset="1" stop-color="#99112a"/></radialGradient>
 </defs>
 ${[
   [157, 61, 1],
   [189, 45, 0.84],
   [767, 39, 0.91],
   [786, 22, 0.94],
   [254, 321, 0.55],
   [268, 313, 0.57],
   [317, 338, 0.56],
 ]
   .map((a, i) => fire(...a, i))
   .join("")}
 <g class="marquee"><g clip-path="url(#hanging)"><image href="${asset("title.webp")}" width="960" height="540" preserveAspectRatio="none"/></g>
 ${spark(290, 89, 0.65, -1.1)}${spark(511, 23, 1, -3.2)}${spark(678, 216, 0.65, -4.7)}${spark(393, 251, 0.55, -2.1)}</g>
 <g clip-path="url(#skillet)"><path class="gleam" fill="url(#steel)" d="M-110 255L-74 255L-114 400L-150 400Z"/></g>
 ${spark(91, 352, 0.7, -2.9)}${spark(909, 163, 1, -4.4)}${spark(947, 67, 0.92, -0.8)}${spark(690, 320, 0.53, -3.8)}
 <g class="runner">
 <ellipse class="tomatoShadow" cx="0" cy="0" rx="24" ry="3.4" fill="#250c2a" opacity=".75"/>
 <g class="leap">
 <g stroke="#301126" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
 <path class="boot leftBoot" d="M-5-10L-6-3L-13-3" fill="none" stroke-width="5"/>
 <path class="boot rightBoot" d="M5-10L6-3L0-3" fill="none" stroke-width="5"/>
 <g class="tomato">
 <path d="M-13-19Q-25-10-26-23M13-22Q27-32 25-21" fill="none" stroke-width="3.5"/>
 <path d="M-2-36C-30-48-26-7-6-8Q15-3 19-21Q23-43-2-36Z" fill="url(#skin)"/>
 <path d="M-3-36L-16-39L-8-41L-12-47L-2-42Q3-51 13-48L5-41L12-36L2-38L-5-32Z" fill="#a8d431" stroke-width="2"/>
 <ellipse fill="#ffefbd" cx="-13" cy="-26" rx="5" ry="7" stroke-width="1.6"/><ellipse fill="#fff4d7" cx="-3" cy="-26" rx="5" ry="7" stroke-width="1.6"/>
 <path stroke-width="3.4" d="M-15-26v2M-5-26v2"/>
 <ellipse fill="#441126" cx="-9" cy="-15" rx="3" ry="2" stroke-width="1.5"/>
 <path d="M8-32Q13-31 14-26" stroke="#ffdaa3" fill="none"/>
 </g></g></g></g>
 <g transform="translate(475 332)"><path class="bonk" d="M-6-2L-18-21L-14-3L-37-7L-20 3L-28 15L-10 8L-3 19L5 5L25 13L19 2L38-8L10-5L14-22Z" fill="#ffdb4f" stroke="#471223" stroke-width="2"/></g>
 </svg>`;
}
