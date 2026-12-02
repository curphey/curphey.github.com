(() => {
  'use strict';
  const artwork = document.querySelector('.artwork');
  const canvas = document.querySelector('.atmosphere');
  const ctx = canvas.getContext('2d');
  const button = document.querySelector('.motion-control');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const flag = new Image();
  let paused = false, frame = 0, last = 0, elapsed = 0, ready = false;
  let width = 0, height = 0;
  function paint() {
    if (!ctx || !ready) return;
    ctx.clearRect(0, 0, width, height);
    const scale = Math.max(width / 1672, height / 941);
    ctx.save();
    ctx.translate((width - 1672 * scale) / 2, 0);
    ctx.scale(scale, scale);
    // Hoist attached to the mast; amplitude grows only towards the fly.
    for (let x = 0; x < 64; x++) {
      const u = x / 64;
      const wave = reduced.matches ? 0 : Math.sin(elapsed * 1.5 - u * 5) * 2.2 * u;
      const fold = reduced.matches ? 0 : Math.cos(elapsed * 1.5 - u * 5) * 1.3 * u;
      ctx.drawImage(flag, x * 5, 0, 5, 160, 835 + x, 130 + wave, 1.05, 32 + fold);
      ctx.fillStyle = `rgba(10,20,35,${.07 + .05 * Math.sin(elapsed * 1.5 - u * 5)})`;
      ctx.fillRect(835 + x, 130 + wave, 1, 32 + fold);
    }
    ctx.restore();
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (last && now - last < 1000 / 24) return;
    elapsed += last ? Math.min((now - last) / 1000, .1) : 0;
    last = now;
    paint();
  }
  function sync() {
    cancelAnimationFrame(frame); last = 0;
    const still = paused || reduced.matches || !ctx;
    button.disabled = reduced.matches || !ctx;
    button.setAttribute('aria-pressed', String(still));
    button.setAttribute('aria-label', button.disabled ? 'Still mode' : paused ? 'Resume flag animation' : 'Pause flag animation');
    button.querySelector('span').textContent = button.disabled ? 'Still mode' : paused ? 'Resume motion' : 'Pause motion';
    paint();
    if (ready && !still && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resize() {
    width = artwork.clientWidth; height = artwork.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    if (ctx) ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  }
  button.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', resize);
  flag.onload = () => { ready = true; resize(); sync(); document.querySelector('.scene-footer').hidden = !ctx; };
  flag.src = 'assets/red-ensign.svg';
  resize();
})();
