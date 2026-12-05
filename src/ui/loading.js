/**
 * Illustrated loading screen.
 *
 * The boot markup and critical CSS live in index.html so the artwork paints
 * before the module graph loads. This module only drives the carousel, the
 * caption and the rotating tips; progress remains owned by main.js so the
 * status line matches the real generation step.
 */

const PANELS = [
  { locale: 'Oceanfront \u00b7 19:42' },
  { locale: 'Night Run \u00b7 02:14' },
  { locale: 'Paradise Beach \u00b7 13:05' },
  { locale: 'The Getaway \u00b7 20:16' },
];

const TIPS = [
  'Press E on the promenade to pick up the beach ball.',
  'Hold Shift to sprint. Space dives under a breaking swell.',
  'Carjack a moving car with F: the driver bails, bystanders film.',
  'M opens the city map. Click anywhere to set a waypoint.',
  'Photo mode (V) freezes the world. Drag to orbit, scroll to zoom.',
  'Three radio stations are sequenced live. N changes the channel.',
  'The cooler on the sand pours one cold drink every 25 seconds.',
  'Contracts live in the phone (P). Rank gates unlock the bigger jobs.',
  'Enter a showroom-spec car and press B to look back down the boulevard.',
];

let slideTimer = 0;
let tipTimer = 0;
let slideIndex = 0;

export function startLoadingScreen() {
  if (typeof document === 'undefined') return;
  const root = document.getElementById('boot');
  if (!root) return;

  const slides = [...root.querySelectorAll('.boot-slide')];
  const indexEl = root.querySelector('#boot-slide-index');
  const localeEl = root.querySelector('#boot-locale');
  const tipEl = root.querySelector('#boot-tip');
  if (!slides.length) return;

  const show = (next) => {
    slideIndex = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === slideIndex));
    if (indexEl) indexEl.textContent = String(slideIndex + 1).padStart(2, '0');
    if (localeEl) localeEl.innerHTML = PANELS[slideIndex].locale.replace('\u00b7', '&middot;');
  };

  // A panel early enough to be seen during a fast load, slow enough to read.
  slideTimer = window.setInterval(() => show(slideIndex + 1), 3900);

  let tip = 0;
  if (tipEl) {
    tipTimer = window.setInterval(() => {
      tip = (tip + 1) % TIPS.length;
      tipEl.style.opacity = '0';
      window.setTimeout(() => {
        tipEl.textContent = TIPS[tip];
        tipEl.style.opacity = '1';
      }, 260);
      tipEl.style.transition = 'opacity .26s ease';
    }, 4400);
  }

  show(0);
  return () => stopLoadingScreen();
}

export function stopLoadingScreen() {
  if (slideTimer) window.clearInterval(slideTimer);
  if (tipTimer) window.clearInterval(tipTimer);
  slideTimer = 0;
  tipTimer = 0;
}
