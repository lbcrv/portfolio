// Progressive enhancement only: the page is complete without this file.
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const landscapes = [...document.querySelectorAll<HTMLElement>('[data-landscape]')];

let paused = false;
const still = () => paused || reduced.matches;

/* ---- landscapes only animate while they are on screen ---- */
const onScreen = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) target.toggleAttribute('data-offscreen', !isIntersecting);
});
landscapes.forEach((el) => onScreen.observe(el));

/* ---- pointer parallax ---- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const layers = landscapes.flatMap((el) =>
    [...el.querySelectorAll<HTMLElement>('[data-depth]')].map((node) => ({ node, depth: Number(node.dataset.depth) })),
  );
  const target = { x: 0, y: 0 };
  const now = { x: 0, y: 0 };
  let frame = 0;

  const tick = () => {
    now.x += (target.x - now.x) * 0.045;
    now.y += (target.y - now.y) * 0.045;
    for (const { node, depth } of layers) {
      node.style.transform = `translate3d(${(-now.x * depth).toFixed(2)}px, ${(-now.y * depth * 0.4).toFixed(2)}px, 0)`;
    }
    const settled = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) < 0.002;
    frame = settled ? 0 : requestAnimationFrame(tick);
  };

  addEventListener(
    'pointermove',
    (e) => {
      if (still()) return;
      target.x = (e.clientX / innerWidth) * 2 - 1;
      target.y = (e.clientY / innerHeight) * 2 - 1;
      frame ||= requestAnimationFrame(tick);
    },
    { passive: true },
  );
}

/* ---- pause control ---- */
const button = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
if (button) {
  const sync = () => (button.hidden = reduced.matches);
  sync();
  reduced.addEventListener('change', sync);
  button.addEventListener('click', () => {
    paused = !paused;
    root.toggleAttribute('data-paused', paused);
    button.textContent = paused ? 'Resume motion' : 'Pause motion';
  });
}
